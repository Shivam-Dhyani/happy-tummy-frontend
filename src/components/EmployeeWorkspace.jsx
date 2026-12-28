/* eslint-disable react/prop-types */
import { useState } from "react";
import RestaurantRounded from "@mui/icons-material/RestaurantRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import EmployeeSection from "./EmployeeSection";
import EmployeeHistory from "./EmployeeHistory";
export default function EmployeeWorkspace({demo}) {
  const [active,setActive]=useState(0);
  return <div className="ht-dashboard"><aside className="ht-side"><h2>My workspace</h2><nav className="ht-nav" aria-label="Employee navigation"><button aria-current={active===0?"page":undefined} onClick={()=>setActive(0)}><RestaurantRounded/>Order tiffin</button><button aria-current={active===1?"page":undefined} onClick={()=>setActive(1)}><ReceiptLongRounded/>My orders</button></nav></aside><section className="ht-content" key={active}>{active===0?<EmployeeSection demo={demo}/>:<EmployeeHistory demo={demo}/>}</section></div>
}
