/* eslint-disable react/prop-types */
import { useState } from "react";
import { Box,Button,Dialog,DialogActions,DialogContent,DialogTitle,TextField,Chip,Stack,Alert,Typography,CircularProgress } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyRounded from "@mui/icons-material/ContentCopyRounded";
import { useDispatch,useSelector } from "react-redux";
import axiosService from "../utils/axiosConfig";
import { getEmployees } from "../redux/thunks/allThunk";

const generatePassword=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,"0")).join("");
const newFields=()=>({name:"",email:"",department:"",employeeCode:"",temporaryPassword:generatePassword()});
export default function ManageEmployees({demo,tenantMode}) {
  const dispatch=useDispatch();
  const {employeesData,employeesDataStatus}=useSelector(s=>s.all);
  const [adding,setAdding]=useState(false),[fields,setFields]=useState(newFields),[access,setAccess]=useState(null),[password,setPassword]=useState(""),[issued,setIssued]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[copied,setCopied]=useState(false);
  const close=()=>{if(!busy){setAdding(false);setAccess(null);setFields(newFields());setPassword("");setError("");}};
  const field=(key)=>({value:fields[key],onChange:e=>setFields(previous=>({...previous,[key]:e.target.value}))});
  async function submit(event) {
    event.preventDefault();setBusy(true);setError("");
    try {
      if(access) {
        await axiosService.put(`/employees/${access._id}/access`,{password});
        setIssued({name:access.name,email:access.email,password});
      } else {
        await axiosService.post("/employees",tenantMode?fields:{name:fields.name});
        if(tenantMode)setIssued({name:fields.name,email:fields.email,password:fields.temporaryPassword});
      }
      setAdding(false);setAccess(null);setFields(newFields());setPassword("");setCopied(false);dispatch(getEmployees());
    } catch(err){setError(err.response?.data?.error||"Unable to save employee. Try again.");}
    finally{setBusy(false);}
  }
  const passwordValue=access?password:fields.temporaryPassword;
  const updatePassword=value=>access?setPassword(value):setFields(previous=>({...previous,temporaryPassword:value}));
  return <Box p={{xs:2,sm:3}}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap" mb={2}>
      <Box><Typography variant="h5" component="h2">Employees</Typography><Typography variant="body2" color="text.secondary">Manage your team and workspace access.</Typography></Box>
      <Button variant="contained" startIcon={<AddIcon/>} onClick={()=>{setFields(newFields());setError("");setAdding(true);}}>Add employee</Button>
    </Stack>
    {employeesDataStatus==="loading"?<Box sx={{py:5,textAlign:"center"}}><CircularProgress/></Box>:employeesDataStatus==="failed"?<Alert severity="warning" action={<Button onClick={()=>dispatch(getEmployees())}>Retry</Button>}>Unable to load employees.</Alert>:<>
      <div className="ht-stat-grid"><div className="ht-stat"><span>Team members</span><strong>{employeesData.length}</strong></div><div className="ht-stat"><span>Login configured</span><strong>{demo?"—":employeesData.filter(e=>e.hasAccess).length}</strong></div><div className="ht-stat"><span>{tenantMode?"Password setup pending":"Not configured"}</span><strong>{demo?"—":employeesData.filter(e=>tenantMode?e.mustChangePassword:!e.hasAccess).length}</strong></div></div>
      <div className="ht-list">{employeesData.length?employeesData.map(e=><div className="ht-order-row" key={e._id}><span className="ht-avatar">{e.name.slice(0,2).toUpperCase()}</span><div style={{minWidth:0,overflowWrap:"anywhere"}}><strong>{e.name}</strong><small>{[e.email,e.department,e.employeeCode].filter(Boolean).join(" · ")|| (demo?"Sample employee":"Employee")}</small>{!demo&&<Chip size="small" label={e.mustChangePassword?"Password setup pending":e.hasAccess?"Login configured":"No login yet"} variant="outlined" sx={{mt:0.5}}/>}</div>{demo?<Chip size="small" label="Demo" variant="outlined"/>:<Button size="small" onClick={()=>{setAccess(e);setPassword(generatePassword());setError("");}}>{e.hasAccess?"Reset password":"Set password"}</Button>}</div>):<div className="ht-empty"><Typography fontWeight={700}>Your team is empty</Typography><Typography variant="body2">Add employees to start managing lunches.</Typography></div>}</div>
    </>}
    <Dialog open={adding||!!access} onClose={close} fullWidth maxWidth="xs" PaperProps={{sx:{borderRadius:4}}}>
      <form onSubmit={submit}><DialogTitle sx={{fontWeight:800}}>{access?`Reset access for ${access.name}`:"Add an employee"}</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{mb:1}}>{access?"This invalidates their previous login sessions. Share the new temporary password privately.":tenantMode?"Create their account and share the temporary password privately. They will choose a new password at first sign-in.":"Enter the employee’s name."}</Typography>
          {!access&&<><TextField autoFocus fullWidth required label="Employee name" margin="dense" {...field("name")} inputProps={{maxLength:120}}/>{tenantMode&&<><TextField fullWidth required type="email" label="Work email" margin="dense" {...field("email")}/><TextField fullWidth label="Department (optional)" margin="dense" {...field("department")} inputProps={{maxLength:100}}/><TextField fullWidth label="Employee ID (optional)" margin="dense" {...field("employeeCode")} inputProps={{maxLength:60}}/></>}</>}
          {(tenantMode||access)&&<><TextField fullWidth required type="text" label="Temporary password" autoComplete="off" value={passwordValue} onChange={e=>updatePassword(e.target.value)} margin="dense" helperText="12–128 characters. Do not share publicly." inputProps={{minLength:12,maxLength:128}}/><Button onClick={()=>updatePassword(generatePassword())} size="small">Generate new password</Button></>}
          {error&&<Alert severity="error" sx={{mt:1}}>{error}</Alert>}
        </DialogContent><DialogActions sx={{p:2}}><Button disabled={busy} onClick={close}>Cancel</Button><Button type="submit" variant="contained" disabled={busy}>{busy?"Saving…":access?"Reset password":"Add employee"}</Button></DialogActions>
      </form>
    </Dialog>
    <Dialog open={!!issued} onClose={()=>setIssued(null)} fullWidth maxWidth="xs" PaperProps={{sx:{borderRadius:4}}}>
      <DialogTitle sx={{fontWeight:800}}>Login details ready</DialogTitle><DialogContent><Alert severity="success" sx={{mb:2}}>{issued?.name} can now sign in. Share these details privately. The password is not shown again after closing this window.</Alert><Typography fontWeight={700}>{issued?.email||issued?.name}</Typography><TextField fullWidth label="Temporary password" value={issued?.password||""} margin="normal" InputProps={{readOnly:true}}/><Button startIcon={<ContentCopyRounded/>} onClick={async()=>{try{await navigator.clipboard.writeText(issued.password);setCopied(true);}catch{setCopied(false);}}}>{copied?"Copied":"Copy password"}</Button></DialogContent><DialogActions><Button variant="contained" onClick={()=>{setIssued(null);setCopied(false);}}>Done</Button></DialogActions>
    </Dialog>
  </Box>;
}
