/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Box, Typography, CircularProgress, Alert, Button, MenuItem, TextField } from "@mui/material";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import RestaurantRounded from "@mui/icons-material/RestaurantRounded";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import { useSelector, useDispatch } from "react-redux";
import { getTiffinsForDateRange } from "../redux/thunks/allThunk";
import { calculateTiffinCost } from "../utils/tiffinConfig";
const labels={full:"Full tiffin",half:"Half tiffin","only-sabji":"Only sabji"};
export default function EmployeeHistory({demo}) {
  const dispatch=useDispatch();
  const { employeesData, tiffinsDateInRangeData, tiffinsDateInRangeDataStatus }=useSelector(s=>s.all);
  const [month,setMonth]=useState(dayjs());
  const [chosen,setChosen]=useState("");
  const id=demo?(chosen||employeesData[0]?._id):employeesData[0]?._id;
  const fetchOrders=()=>dispatch(getTiffinsForDateRange({start:month.startOf("month").toISOString(),end:month.add(1,"month").startOf("month").toISOString()}));
  useEffect(()=>{if(month?.isValid())dispatch(getTiffinsForDateRange({start:month.startOf("month").toISOString(),end:month.add(1,"month").startOf("month").toISOString()}))},[month,dispatch]);
  const orders=(tiffinsDateInRangeData||[]).filter(o=>o.employeeId?._id===id||o.employeeId===id);
  const total=orders.reduce((sum,o)=>sum+calculateTiffinCost(o),0);
  return <Box p={{xs:2,sm:3}}>
    <Typography variant="h5" component="h2">My order history</Typography><Typography color="text.secondary" variant="body2" sx={{mb:2}}>Your meals and expenses, month by month.</Typography>
    <Box sx={{display:"flex",gap:1,flexWrap:"wrap"}}><DatePicker views={["month","year"]} label="Month" value={month} onChange={v=>v?.isValid()&&setMonth(v)} sx={{minWidth:180,flex:1}}/>{demo&&<TextField select label="Sample employee" value={id||""} onChange={e=>setChosen(e.target.value)} sx={{minWidth:180,flex:1}}>{employeesData.map(e=><MenuItem key={e._id} value={e._id}>{e.name}</MenuItem>)}</TextField>}</Box>
    {tiffinsDateInRangeDataStatus==="loading"?<Box sx={{p:4,textAlign:"center"}}><CircularProgress/></Box>:tiffinsDateInRangeDataStatus==="failed"?<Alert severity="warning" action={<Button onClick={fetchOrders}>Retry</Button>}>Unable to load your orders.</Alert>:<>
      <div className="ht-stat-grid"><div className="ht-stat"><span>Tiffins ordered</span><strong>{orders.length}</strong></div><div className="ht-stat"><span>Total cost</span><strong>₹{total.toFixed(0)}</strong></div><div className="ht-stat"><span>Days with orders</span><strong>{new Set(orders.map(o=>dayjs(o.date).format("YYYY-MM-DD"))).size}</strong></div></div>
      <div className="ht-list">{orders.length?orders.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).map(o=><div className="ht-order-row" key={o._id}><span className="ht-avatar"><RestaurantRounded/></span><div><strong>{labels[o.tiffinType]||o.tiffinType}</strong><small>{dayjs(o.date).format("DD MMM YYYY")} · {o.vegetableId?.name||"Menu item"}</small></div><strong>₹{calculateTiffinCost(o)}</strong></div>):<div className="ht-empty"><ReceiptLongRounded/><Typography fontWeight={700}>No orders this month</Typography><Typography variant="body2">Your placed orders will appear here.</Typography></div>}</div>
    </>}
  </Box>;
}
