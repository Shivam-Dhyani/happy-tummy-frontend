import { useEffect,useState } from "react";
import { Box,Typography,Button,Dialog,DialogActions,DialogContent,DialogTitle,CircularProgress,Alert } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import WhatsAppRounded from "@mui/icons-material/WhatsApp";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import dayjs from "dayjs";
import {useDispatch,useSelector} from "react-redux";
import {getTiffinsForDateRange} from "../redux/thunks/allThunk";
import {calculateTiffinCost,calculateEmployeeOrders,calculateTotalCost,countUniqueDates} from "../utils/tiffinConfig";
import {convertUTCDateToIST} from "../utils/dateConfig";
import {handleSendMessage} from "../utils/whatsappConfig";
const labels={full:"Full tiffin",half:"Half tiffin","only-sabji":"Only sabji"};
export default function MonthlyOrders(){
 const dispatch=useDispatch();
 const [month,setMonth]=useState(dayjs().subtract(1,"month"));
 const [selected,setSelected]=useState(null);
 const {tiffinsDateInRangeData:orders,tiffinsDateInRangeDataStatus:status}=useSelector(s=>s.all);
 const request=()=>({start:month.startOf("month").toISOString(),end:month.add(1,"month").startOf("month").toISOString()});
 useEffect(()=>{if(month?.isValid())dispatch(getTiffinsForDateRange({start:month.startOf("month").toISOString(),end:month.add(1,"month").startOf("month").toISOString()}));},[month,dispatch]);
 const employees=calculateEmployeeOrders(orders.filter(o=>o.employeeId&&o.vegetableId));
 const share=()=>handleSendMessage(`*Tiffin Summary for ${selected.name}*\nMonth: ${month.format("MMMM YYYY")}\nTotal: ₹${selected.totalCost}\nTiffins: ${selected.totalOrders}\n\n${selected.orderList.map(o=>`${convertUTCDateToIST(o.date,"DD/MM/YYYY")} — ${labels[o.tiffinType]} · ${o.vegetableId?.name} · ₹${calculateTiffinCost(o)}`).join("\n")}`);
 return <Box>
  <DatePicker sx={{mb:1,width:{xs:"100%",sm:250}}} views={["month","year"]} label="Billing month" value={month} onChange={v=>v?.isValid()&&setMonth(v)}/>
  {status==="loading"?<Box sx={{textAlign:"center",py:5}}><CircularProgress/></Box>:status==="failed"?<Alert severity="warning" action={<Button onClick={()=>dispatch(getTiffinsForDateRange(request()))}>Retry</Button>}>Could not load monthly orders.</Alert>:<>
  <div className="ht-stat-grid"><div className="ht-stat"><span>Total bill</span><strong>{calculateTotalCost(orders)}</strong></div><div className="ht-stat"><span>Total tiffins</span><strong>{orders.length}</strong></div><div className="ht-stat"><span>Order days</span><strong>{countUniqueDates(orders)}</strong></div></div>
  <Typography fontWeight={800} mb={1}>Employee statements</Typography>
  <div className="ht-list">{employees.length?employees.map(e=><Box key={e.employeeId} component="button" onClick={()=>setSelected(e)} className="ht-order-row" sx={{width:"100%",border:0,borderBottom:"1px solid #dbe7f5",backgroundColor:"white",textAlign:"left",cursor:"pointer",font:"inherit","&:hover":{bgcolor:"#f4f9ff"}}}><span className="ht-avatar">{e.name.slice(0,2).toUpperCase()}</span><div><strong>{e.name}</strong><small>{e.totalOrders} meals · View details</small></div><strong>₹{e.totalCost}</strong></Box>):<div className="ht-empty"><ReceiptLongRounded/><Typography fontWeight={700}>No orders this month</Typography><Typography variant="body2">Choose another month to view statements.</Typography></div>}</div></>}
  <Dialog open={!!selected} onClose={()=>setSelected(null)} fullWidth maxWidth="sm"><DialogTitle>{selected?.name} · {month.format("MMM YYYY")}</DialogTitle><DialogContent><div className="ht-stat"><span>Total monthly cost</span><strong>₹{selected?.totalCost||0}</strong></div><Box mt={2} className="ht-list">{selected?.orderList.map((o,i)=><div className="ht-order-row" key={i}><span className="ht-avatar">{dayjs(o.date).format("DD")}</span><div><strong>{labels[o.tiffinType]}</strong><small>{dayjs(o.date).format("DD MMM")} · {o.vegetableId?.name}</small></div><strong>₹{calculateTiffinCost(o)}</strong></div>)}</Box></DialogContent><DialogActions><Button onClick={()=>setSelected(null)}>Close</Button><Button variant="contained" startIcon={<WhatsAppRounded/>} onClick={share}>Share statement</Button></DialogActions></Dialog>
 </Box>
}
