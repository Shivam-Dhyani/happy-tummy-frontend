import { useEffect,useState } from "react";
import { Box,Typography,Button,Dialog,DialogActions,DialogContent,DialogTitle,CircularProgress,Alert,Chip } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import WhatsAppRounded from "@mui/icons-material/WhatsApp";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import dayjs from "dayjs";
import {useDispatch,useSelector} from "react-redux";
import {getTiffinsForDate} from "../redux/thunks/allThunk";
import {convertUTCDateToIST} from "../utils/dateConfig";
import {handleSendMessage} from "../utils/whatsappConfig";
import {calculateTiffinCost} from "../utils/tiffinConfig";
const types=[["full","Full tiffins"],["half","Half tiffins"],["only-sabji","Only sabji"]];
export default function DailyOrders(){
 const dispatch=useDispatch();
 const [date,setDate]=useState(dayjs().add(1,"day"));
 const [message,setMessage]=useState("");
 const {tiffinsDateData:orders,tiffinsDateDataStatus:status}=useSelector(s=>s.all);
 const fetchOrders=()=>dispatch(getTiffinsForDate({start:date.startOf("day").toISOString()}));
 useEffect(()=>{if(date?.isValid())dispatch(getTiffinsForDate({start:date.startOf("day").toISOString()}));},[date,dispatch]);
 const count=type=>orders.filter(o=>o.tiffinType===type).length;
 const preview=()=>{
   const sections=types.map(([type,label])=>{
     const selected=orders.filter(o=>o.tiffinType===type);
     const counts=selected.reduce((acc,o)=>{const n=o.vegetableId?.name||"Unknown item";acc[n]=(acc[n]||0)+1;return acc;},{});
     return selected.length?`*${label}*\n${Object.entries(counts).map(([n,c])=>`${n} (${c})`).join("\n")}`:"";
   }).filter(Boolean).join("\n\n");
   setMessage(`Order Date: ${convertUTCDateToIST(orders[0]?.date,"DD MMM, YYYY")}\n\n${sections}`);
 };
 return <Box>
   <Box sx={{display:"flex",flexWrap:"wrap",gap:1,alignItems:"center",justifyContent:"space-between",mb:2}}><DatePicker label="Order date" format="DD/MM/YYYY" value={date} onChange={v=>v?.isValid()&&setDate(v)} sx={{maxWidth:250,flex:1}}/><Button variant="contained" startIcon={<WhatsAppRounded/>} disabled={status!=="success"||!orders.length} onClick={preview}>Share daily count</Button></Box>
   {status==="loading"?<Box sx={{textAlign:"center",py:5}}><CircularProgress/></Box>:status==="failed"?<Alert severity="warning" action={<Button onClick={fetchOrders}>Retry</Button>}>Could not load orders.</Alert>:<>
   <div className="ht-stat-grid">{types.map(([type,label])=><div className="ht-stat" key={type}><span>{label}</span><strong>{count(type)}</strong></div>)}</div>
   <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}><Typography fontWeight={800}>Orders for {date.format("DD MMM")}</Typography><Chip label={`${orders.length} total`} size="small" color="primary" variant="outlined"/></Box>
   <div className="ht-list">{orders.length?orders.map((o,i)=><div className="ht-order-row" key={o._id||i}><span className="ht-avatar">{(o.employeeId?.name||"?").slice(0,2).toUpperCase()}</span><div><strong>{o.employeeId?.name||"Employee"}</strong><small>{types.find(x=>x[0]===o.tiffinType)?.[1]||o.tiffinType} · {o.vegetableId?.name||"Menu item"}</small></div><strong>₹{calculateTiffinCost(o)}</strong></div>):<div className="ht-empty"><ReceiptLongRounded/><Typography fontWeight={700}>No orders for this date</Typography><Typography variant="body2">Orders will appear as employees choose their meals.</Typography></div>}</div></>}
   <Dialog open={!!message} onClose={()=>setMessage("")} fullWidth maxWidth="xs"><DialogTitle>Daily lunch count</DialogTitle><DialogContent><Typography component="pre" sx={{whiteSpace:"pre-wrap",fontFamily:"inherit",bgcolor:"#f4f9ff",p:2,borderRadius:3}}>{message}</Typography></DialogContent><DialogActions><Button onClick={()=>setMessage("")}>Close</Button><Button variant="contained" startIcon={<WhatsAppRounded/>} onClick={()=>handleSendMessage(message)}>Open WhatsApp</Button></DialogActions></Dialog>
 </Box>
}
