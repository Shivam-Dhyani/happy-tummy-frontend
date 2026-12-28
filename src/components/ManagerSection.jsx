/* eslint-disable react/prop-types */
import { useState } from "react";
import RestaurantMenuRounded from "@mui/icons-material/RestaurantMenuRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import GroupsRounded from "@mui/icons-material/GroupsRounded";
import TiffinOrders from "./TiffinOrders";
import ManageEmployees from "./ManageEmployees";
import AddMenu from "./AddMenu";
const sections = [
  { label:"Orders", icon:ReceiptLongRounded },
  { label:"Menu", icon:RestaurantMenuRounded },
  { label:"Employees", icon:GroupsRounded },
];
export default function ManagerSection({demo,tenantMode}) {
  const [active,setActive]=useState(0);
  return <div className="ht-dashboard">
    <aside className="ht-side"><h2>Manage workspace</h2><nav className="ht-nav" aria-label="Manager navigation">{sections.map(({label,icon:Icon},i)=><button key={label} aria-current={active===i?"page":undefined} onClick={()=>setActive(i)}><Icon/>{label}</button>)}</nav></aside>
    <section className="ht-content" key={active}>
      {active===0?<TiffinOrders/>:active===1?<AddMenu/>:<ManageEmployees demo={demo} tenantMode={tenantMode}/>}
    </section>
  </div>;
}
