/* eslint-disable react/prop-types */
import { useState } from "react";
import { Box,Button,Dialog,DialogActions,DialogContent,DialogTitle,TextField,Chip,Stack,Alert,Typography,CircularProgress } from "@mui/material";
import PasswordField from "./PasswordField";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import LinkRounded from "@mui/icons-material/LinkRounded";
import { useDispatch,useSelector } from "react-redux";
import axiosService from "../utils/axiosConfig";
import { getEmployees } from "../redux/thunks/allThunk";

const newFields=()=>({name:"",email:"",department:"",employeeCode:""});
const generatePassword=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");
const status=e=>!e.hasAccess?"No login yet":!e.mustChangePassword?"Active":e.inviteExpiresAt?(new Date(e.inviteExpiresAt)>new Date()?"Invitation pending":"Invitation expired"):"Password setup pending";
export default function ManageEmployees({demo,tenantMode}) {
  const dispatch=useDispatch();
  const {employeesData,employeesDataStatus}=useSelector(s=>s.all);
  const [adding,setAdding]=useState(false),[fields,setFields]=useState(newFields),[access,setAccess]=useState(null),[password,setPassword]=useState(""),[issued,setIssued]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[copied,setCopied]=useState(false);
  const close=()=>{if(!busy){setAdding(false);setAccess(null);setFields(newFields());setPassword("");setError("");}};
  const field=key=>({value:fields[key],onChange:e=>setFields(previous=>({...previous,[key]:e.target.value}))});
  async function submit(event) {
    event.preventDefault();setBusy(true);setError("");
    try {
      if(access) {
        if(tenantMode){
          const {data}=await axiosService.post(`/employees/${access._id}/invitation`,{});
          setIssued({name:access.name,email:access.email,...data.invitation});
        }else{
          await axiosService.put(`/employees/${access._id}/access`,{password});
          setIssued({name:access.name,email:access.email,password});
        }
      } else {
        const {data}=await axiosService.post("/employees",tenantMode?fields:{name:fields.name});
        if(tenantMode)setIssued({name:fields.name,email:fields.email,...data.invitation});
      }
      setAdding(false);setAccess(null);setFields(newFields());setPassword("");setCopied(false);dispatch(getEmployees());
    } catch(err){setError(err.response?.data?.error||"Unable to save employee. Try again.");}
    finally{setBusy(false);}
  }
  const actionLabel=e=>tenantMode?(e.mustChangePassword?"New invite":"Reset access"):(e.hasAccess?"Reset password":"Set password");
  const delivery=issued?.delivery;
  return <Box p={{xs:2,sm:3}}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap" mb={2}>
      <Box><Typography variant="h5" component="h2">Employees</Typography><Typography variant="body2" color="text.secondary">Manage your team and workspace access.</Typography></Box>
      <Button variant="contained" startIcon={<AddIcon/>} onClick={()=>{setFields(newFields());setError("");setAdding(true);}}>Add employee</Button>
    </Stack>
    {employeesDataStatus==="loading"?<Box sx={{py:5,textAlign:"center"}}><CircularProgress/></Box>:employeesDataStatus==="failed"?<Alert severity="warning" action={<Button onClick={()=>dispatch(getEmployees())}>Retry</Button>}>Unable to load employees.</Alert>:<>
      <div className="ht-stat-grid"><div className="ht-stat"><span>Team members</span><strong>{employeesData.length}</strong></div><div className="ht-stat"><span>Active accounts</span><strong>{demo?"—":employeesData.filter(e=>e.hasAccess&&!e.mustChangePassword).length}</strong></div><div className="ht-stat"><span>{tenantMode?"Awaiting setup":"Not configured"}</span><strong>{demo?"—":employeesData.filter(e=>tenantMode?e.mustChangePassword:!e.hasAccess).length}</strong></div></div>
      <div className="ht-list">{employeesData.length?employeesData.map(e=><div className="ht-order-row" key={e._id}><span className="ht-avatar">{e.name.slice(0,2).toUpperCase()}</span><div style={{minWidth:0,overflowWrap:"anywhere"}}><strong>{e.name}</strong><small>{[e.email,e.department,e.employeeCode].filter(Boolean).join(" · ")|| (demo?"Sample employee":"Employee")}</small>{!demo&&<Chip size="small" label={status(e)} color={e.hasAccess&&!e.mustChangePassword?"success":"default"} variant="outlined" sx={{mt:0.5}}/>}</div>{demo?<Chip size="small" label="Demo" variant="outlined"/>:<Button size="small" onClick={()=>{setAccess(e);setPassword(tenantMode?"":generatePassword());setError("");}}>{actionLabel(e)}</Button>}</div>):<div className="ht-empty"><Typography fontWeight={700}>Your team is empty</Typography><Typography variant="body2">Add employees to start managing lunches.</Typography></div>}</div>
    </>}
    <Dialog open={adding||!!access} onClose={close} fullWidth maxWidth="xs">
      <form onSubmit={submit}><DialogTitle>{access?(tenantMode?(access.mustChangePassword?"Issue a new invitation":"Reset employee access"):`Reset access for ${access.name}`):"Add an employee"}</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{mb:1}}>{access?(tenantMode?`Issue a new private link for ${access.name}. Previous invitation links, passwords and sessions will stop working.`:"Share the new password privately."):tenantMode?"Create an employee account. They will set their own password using a private activation link.":"Enter the employee’s name."}</Typography>
          {!access&&<><TextField autoFocus fullWidth required label="Employee name" margin="dense" {...field("name")} inputProps={{maxLength:120}}/>{tenantMode&&<><TextField fullWidth required type="email" label="Work email" margin="dense" {...field("email")}/><TextField fullWidth label="Department (optional)" margin="dense" {...field("department")} inputProps={{maxLength:100}}/><TextField fullWidth label="Employee ID (optional)" margin="dense" {...field("employeeCode")} inputProps={{maxLength:60}}/></>}</>}
          {tenantMode&&<Alert severity="info" icon={<LinkRounded/>} sx={{mt:2}}>The activation link expires in 24 hours. If email delivery is configured for your company, we will send it automatically. Otherwise, copy and share it privately.</Alert>}
          {!tenantMode&&access&&<><PasswordField fullWidth required label="Temporary password" autoComplete="off" value={password} onChange={e=>setPassword(e.target.value)} margin="dense" helperText="12–128 characters. Do not share publicly." inputProps={{minLength:12,maxLength:128}}/><Button onClick={()=>setPassword(generatePassword())} size="small">Generate new password</Button></>}
          {error&&<Alert severity="error" sx={{mt:1}}>{error}</Alert>}
        </DialogContent><DialogActions><Button disabled={busy} onClick={close}>Cancel</Button><Button type="submit" variant="contained" disabled={busy}>{busy?"Saving…":access?(tenantMode?"Issue invitation":"Reset password"):(tenantMode?"Create invitation":"Add employee")}</Button></DialogActions>
      </form>
    </Dialog>
    <Dialog open={!!issued} onClose={()=>setIssued(null)} fullWidth maxWidth="xs">
      <DialogTitle>{issued?.url?"Invitation ready":"Login details ready"}</DialogTitle><DialogContent>
        <Alert severity={delivery==="failed"||delivery==="rate_limited"?"warning":"success"} sx={{mb:2}}>{issued?.url?(delivery==="sent"?"Invitation email sent.":delivery==="failed"||delivery==="rate_limited"?"Account saved, but automatic email was not delivered. Copy the private link and share it manually.":"Account saved. Automatic email isn't configured for this company; share the link privately."):"Share these details privately."}</Alert>
        <Typography fontWeight={700}>{issued?.name}</Typography><Typography color="text.secondary" variant="body2">{issued?.email}</Typography>
        {issued?.url ? <TextField fullWidth multiline minRows={2} label="Private activation link" value={issued.url} margin="normal" InputProps={{readOnly:true}}/> : <PasswordField fullWidth label="Temporary password" value={issued?.password||""} margin="normal" InputProps={{readOnly:true}} autoComplete="off"/>}
        {issued?.url&&<Typography variant="caption" color="text.secondary">One-time use · expires in 24 hours · share only with this employee.</Typography>}
      </DialogContent><DialogActions><Button startIcon={<ContentCopyRounded/>} onClick={async()=>{try{await navigator.clipboard.writeText(issued.url||issued.password);setCopied(true);}catch{setCopied(false);}}}>{copied?"Copied":issued?.url?"Copy link":"Copy password"}</Button><Button variant="contained" onClick={()=>{setIssued(null);setCopied(false);}}>Done</Button></DialogActions>
    </Dialog>
  </Box>;
}
