/* eslint-disable react/prop-types */
import { lazy, Suspense, useEffect, useState } from "react";
import { AppBar, Toolbar, Typography, Button, Box, CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions, TextField, ToggleButtonGroup, ToggleButton, Chip, Stack, Container } from "@mui/material";
import RestaurantRounded from "@mui/icons-material/RestaurantRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
const ManagerSection = lazy(() => import("./ManagerSection"));
import LandingPage from "./LandingPage";
const EmployeeSection = lazy(() => import("./EmployeeWorkspace"));
import "./Workspace.css";
import { Provider, useDispatch, useSelector } from "react-redux";
import { getEmployees } from "../redux/thunks/allThunk";
import { createAppStore } from "../redux/store";
import { setWorkspace, loginWorkspace, registerWorkspace, changeWorkspacePassword, logoutWorkspace } from "../utils/axiosConfig";
import { resetDemo } from "../utils/demoApi";

function Workspace({ session }) {
  const dispatch = useDispatch();
  const status = useSelector(state => state.all.employeesDataStatus);
  useEffect(() => { dispatch(getEmployees()); }, [dispatch]);
  return (
    <Container maxWidth="lg" sx={{ pt: 0, pb: 6 }}>
      {status === "loading" || status === "idle" ? <Box sx={{ display:"grid", placeItems:"center", minHeight:220, gap:2 }}><CircularProgress/><Typography>Getting your workspace ready…</Typography></Box> :
        status === "failed" ? <Alert severity="warning" action={<Button onClick={() => dispatch(getEmployees())}>Retry</Button>}>Could not connect to the workspace. Try again in a moment.</Alert> :
        <Suspense fallback={<Box sx={{ p:4, textAlign:"center" }}><CircularProgress/></Box>}>{session.role === "Manager" ? <ManagerSection demo={session.mode === "demo"} tenantMode={!!session.companyId}/> : <EmployeeSection demo={session.mode === "demo"}/>}</Suspense>}
    </Container>
  );
}

function AccessDialog({ kind, onClose, onSuccess, onSwitch, forced=false, onSignOut }) {
  const register = kind === "register";
  const changing = kind === "password";
  const [name,setName]=useState("");
  const [companyName,setCompanyName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [currentPassword,setCurrentPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const title=changing ? (forced?"Set your personal password":"Change your password") : register?"Create company workspace":"Welcome back";
  async function submit(event) {
    event.preventDefault();setError("");
    if ((register||changing) && (password.length<12||password.length>128)) return setError("Choose a password with 12–128 characters.");
    if ((register||changing) && password!==confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const result=changing?await changeWorkspacePassword({currentPassword,newPassword:password}):register?await registerWorkspace({name,companyName,email,password}):await loginWorkspace({email,password});
      setPassword("");setCurrentPassword("");setConfirm("");onSuccess(result);
    } catch(err) {setError(err.response?.data?.error||"Unable to connect. Please try again.");}
    finally {setBusy(false);}
  }
  return <Dialog open onClose={busy||forced?undefined:onClose} disableEscapeKeyDown={forced||busy} fullWidth maxWidth="xs" PaperProps={{sx:{borderRadius:4}}}>
    <form onSubmit={submit}>
      <DialogTitle sx={{fontWeight:850,pb:1}}>{title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{mb:1.5}}>{changing ? (forced?"Your admin gave you a temporary password. Choose a new password before accessing your orders.":"Choose a new password to keep your account secure.") : register?"Create an independent workspace for your company. You’ll be its admin and can add employees from your dashboard.":"Sign in with your work email. We’ll automatically find your company and permissions."}</Typography>
        {register&&<><TextField fullWidth required label="Company name" autoComplete="organization" value={companyName} onChange={e=>setCompanyName(e.target.value)} margin="dense" inputProps={{maxLength:120}}/><TextField fullWidth required label="Your full name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} margin="dense" inputProps={{maxLength:120}}/></>}
        {!changing&&<TextField autoFocus={!register} fullWidth required type="email" label="Work email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} margin="dense"/>}
        {changing&&<TextField autoFocus fullWidth required type="password" label={forced?"Temporary password":"Current password"} autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} margin="dense"/>}
        <TextField fullWidth required type="password" label={changing?"New password":"Password"} helperText={register||changing?"At least 12 characters.":undefined} autoComplete={register||changing?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} margin="dense" inputProps={{maxLength:128}}/>
        {(register||changing)&&<TextField fullWidth required type="password" label="Confirm password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} margin="dense"/>}
        {error&&<Alert sx={{mt:1}} severity="error">{error}</Alert>}
        {busy&&<Typography variant="caption" color="text.secondary">Connecting to your workspace. This can take a moment.</Typography>}
        {!changing&&<Box sx={{mt:2,pt:2,borderTop:"1px solid #dbe7f5"}}><Typography variant="body2" color="text.secondary">{register?"Already have an account?":"New company? Create your admin account. Invited employees can sign in directly."}</Typography><Button disabled={busy} onClick={()=>onSwitch(register?"login":"register")} sx={{px:0,mt:0.5}}>{register?"Sign in instead":"Create company workspace"}</Button></Box>}
      </DialogContent>
      <DialogActions sx={{p:2,gap:1}}><Button disabled={busy} onClick={forced?onSignOut:onClose}>{forced?"Sign out":"Cancel"}</Button><Button variant="contained" type="submit" disabled={busy}>{busy?"Please wait…":changing?"Save password":register?"Create workspace":"Sign in"}</Button></DialogActions>
    </form>
  </Dialog>;
}

export default function HappyTummyApp() {
  const [session, setSession] = useState(null);
  const [dialog,setDialog] = useState(null);
  const [signingOut,setSigningOut] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [notice, setNotice] = useState("");
  const home = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try { if(session?.mode==="live") await logoutWorkspace(); }
    catch { setNotice("Signed out on this device. The server could not confirm session revocation."); }
    finally { setWorkspace(null); setSession(null); setDialog(null); setSigningOut(false); window.scrollTo({top:0,behavior:"auto"}); }
  };
  useEffect(() => {
    const install = event => { event.preventDefault(); setDeferredPrompt(event); };
    const expired = () => { setWorkspace(null); setSession(null); setNotice("Your workspace session expired. Please sign in again."); setDialog("login"); };
    window.addEventListener("beforeinstallprompt", install);
    window.addEventListener("ht-session-expired", expired);
    return () => { window.removeEventListener("beforeinstallprompt", install); window.removeEventListener("ht-session-expired", expired); };
  }, []);
  function openDemo(role) { setWorkspace("demo"); setNotice(""); setSession({ mode:"demo", role, id:Date.now(), store:createAppStore() }); window.scrollTo({ top:0, behavior:"auto" }); }
  function openLive(data) { setWorkspace("live",data.token); setNotice(""); setDialog(data.mustChangePassword?"password":null); setSession({ mode:"live", id:Date.now(), role:data.role==="manager"?"Manager":"Employee", name:data.name, email:data.email, companyName:data.companyName, companyId:data.companyId, mustChangePassword:data.mustChangePassword, store:createAppStore() }); window.scrollTo({top:0,behavior:"auto"}); }
  async function install() { if (!deferredPrompt) return; try { await deferredPrompt.prompt(); await deferredPrompt.userChoice; } finally { setDeferredPrompt(null); } }
  return (
    <>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor:"rgba(244,249,255,.94)", backdropFilter:"blur(14px)", borderBottom:"1px solid #dbe7f5", color:"#15365e" }}>
        <Toolbar sx={{ maxWidth:1168, width:"100%", mx:"auto", minHeight:{ xs:68, sm:76 }, justifyContent:"space-between", gap:1, px:{ xs:2, sm:3 } }}>
          <Button color="inherit" onClick={home} startIcon={<RestaurantRounded sx={{ color:"#176bc0" }}/>} sx={{ fontSize:{ xs:"1rem", sm:"1.2rem" }, fontWeight:850, p:0, whiteSpace:"nowrap", minWidth:0 }}>Happy Tummy</Button>
          <Stack direction="row" alignItems="center" spacing={1}>
            {deferredPrompt && <Button onClick={install} startIcon={<DownloadRounded/>} sx={{ display:{ xs:"none", sm:"inline-flex" }}}>Install</Button>}
            {session ? <Button onClick={home} disabled={signingOut} startIcon={<ArrowBackRounded/>} size="small" variant="outlined">{session.mode === "live" ? "Sign out" : "Home"}</Button> : <Button variant="outlined" onClick={() => setDialog("login")} startIcon={<LockRounded/>} size="small">Sign in</Button>}
          </Stack>
        </Toolbar>
      </AppBar>
      {notice && <Alert severity="info" onClose={() => setNotice("")}>{notice}</Alert>}
      {!session ? <LandingPage onDemo={openDemo} onLogin={() => setDialog("login")} onRegister={() => setDialog("register")}/> : (
        <div className="ht-app">
          <Container maxWidth="lg" sx={{ pt:3 }}>
            <Box className="ht-workspace-head">
              <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                <Box><Chip label={session.mode === "demo" ? "Interactive demo · fictional data" : session.role === "Manager" ? "Company admin" : "Employee"} color={session.mode === "demo" ? "secondary" : "success"} size="small"/><Typography variant="h4" sx={{ mt:1,fontWeight:800, letterSpacing:"-.045em" }}>{session.companyName || (session.role === "Manager" ? "Manager workspace" : "Order your tiffin")}</Typography>{session.name && <Typography color="text.secondary">Welcome, {session.name}</Typography>}</Box>
                {session.mode === "live" && !session.mustChangePassword && <Button size="small" variant="outlined" onClick={()=>setDialog("password")}>Change password</Button>}
                {session.mode === "demo" && <Stack spacing={1}><ToggleButtonGroup size="small" exclusive value={session.role} onChange={(_, role) => role && openDemo(role)} aria-label="Demo role"><ToggleButton value="Employee">Employee</ToggleButton><ToggleButton value="Manager">Manager</ToggleButton></ToggleButtonGroup><Button size="small" onClick={() => { resetDemo(); openDemo(session.role); }}>Reset sample data</Button></Stack>}
              </Stack>
            </Box>
          </Container>
          {!session.mustChangePassword&&<Provider store={session.store} key={session.id}><Workspace session={session}/></Provider>}
        </div>
      )}
      {dialog&&<AccessDialog key={dialog} kind={dialog} forced={!!session?.mustChangePassword} onClose={()=>setDialog(null)} onSignOut={home} onSuccess={openLive} onSwitch={setDialog}/>}
    </>
  );
}
