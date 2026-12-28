/* eslint-disable react/prop-types */
import { lazy, Suspense, useEffect, useState, useCallback } from "react";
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
import { setWorkspace, loginWorkspace, registerWorkspace, changeWorkspacePassword, logoutWorkspace, restoreWorkspace, hasSavedSession, acceptInvitation, sessionMarker } from "../utils/axiosConfig";
import { resetDemo } from "../utils/demoApi";

function Workspace({ session }) {
  const dispatch = useDispatch();
  const status = useSelector(state => state.all.employeesDataStatus);
  const [ready,setReady]=useState(status==="success");
  useEffect(()=>{if(status==="success")setReady(true);},[status]);
  useEffect(() => { dispatch(getEmployees()); }, [dispatch]);
  return (
    <Container maxWidth="lg" sx={{ pt: 0, pb: 6 }}>
      {!ready && (status === "loading" || status === "idle") ? <Box sx={{ display:"grid", placeItems:"center", minHeight:220, gap:2 }}><CircularProgress/><Typography>Getting your workspace ready…</Typography></Box> :
        !ready && status === "failed" ? <Alert severity="warning" action={<Button onClick={() => dispatch(getEmployees())}>Retry</Button>}>Could not connect to the workspace. Try again in a moment.</Alert> :
        <Suspense fallback={<Box sx={{ p:4, textAlign:"center" }}><CircularProgress/></Box>}>{session.role === "Manager" ? <ManagerSection demo={session.mode === "demo"} tenantMode={!!session.companyId}/> : <EmployeeSection demo={session.mode === "demo"}/>}</Suspense>}
    </Container>
  );
}

function AccessDialog({ kind, onClose, onSuccess, onSwitch, forced=false, onSignOut, inviteToken }) {
  const register = kind === "register";
  const changing = kind === "password";
  const inviting = kind === "invite";
  const choosing=register||changing||inviting;
  const [name,setName]=useState("");
  const [companyName,setCompanyName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [currentPassword,setCurrentPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const title=inviting?"Activate your account":changing ? (forced?"Set your personal password":"Change your password") : register?"Create company workspace":"Welcome back";
  async function submit(event) {
    event.preventDefault();setError("");
    if (choosing && (password.length<12||password.length>128)) return setError("Choose a password with 12–128 characters.");
    if (choosing && password!==confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const result=inviting?await acceptInvitation({token:inviteToken,password}):changing?await changeWorkspacePassword({...(!forced?{currentPassword}:{}),newPassword:password}):register?await registerWorkspace({name,companyName,email,password}):await loginWorkspace({email,password});
      setPassword("");setCurrentPassword("");setConfirm("");onSuccess(result);
    } catch(err) {setError(err.response?.data?.error||"Unable to connect. Please try again.");}
    finally {setBusy(false);}
  }
  return <Dialog open onClose={busy||forced?undefined:onClose} disableEscapeKeyDown={forced||busy} fullWidth maxWidth="xs">
    <form onSubmit={submit}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{mb:1.5}}>{inviting?"Choose your own password to join the company that invited you. This private link can be used only once.":changing ? (forced?"You signed in with a temporary password. Choose your personal password to finish setting up your account.":"Choose a new password to keep your account secure.") : register?"Create an independent workspace for your company. You’ll be its admin and can add employees from your dashboard.":"Sign in with your work email. We’ll automatically find your company and permissions."}</Typography>
        {register&&<><TextField fullWidth required label="Company name" autoComplete="organization" value={companyName} onChange={e=>setCompanyName(e.target.value)} margin="dense" inputProps={{maxLength:120}}/><TextField fullWidth required label="Your full name" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} margin="dense" inputProps={{maxLength:120}}/></>}
        {!changing&&!inviting&&<TextField autoFocus={!register} fullWidth required type="email" label="Work email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} margin="dense"/>}
        {changing&&!forced&&<TextField autoFocus fullWidth required type="password" label={forced?"Temporary password":"Current password"} autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} margin="dense"/>}
        <TextField fullWidth required type="password" label={changing||inviting?"New password":"Password"} helperText={choosing?"At least 12 characters.":undefined} autoComplete={choosing?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} margin="dense" inputProps={{maxLength:128}}/>
        {choosing&&<TextField fullWidth required type="password" label="Confirm password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} margin="dense"/>}
        {error&&<Alert sx={{mt:1}} severity="error">{error}</Alert>}
        {busy&&<Typography variant="caption" color="text.secondary">Connecting to your workspace. This can take a moment.</Typography>}
        {!changing&&!inviting&&<Box sx={{mt:2,pt:2,borderTop:"1px solid #dbe7f5"}}><Typography variant="body2" color="text.secondary">{register?"Already have an account?":"New company? Create your admin account. Invited employees can sign in directly."}</Typography><Button disabled={busy} onClick={()=>onSwitch(register?"login":"register")} sx={{px:0,mt:0.5}}>{register?"Sign in instead":"Create company workspace"}</Button></Box>}
      </DialogContent>
      <DialogActions><Button disabled={busy} onClick={forced?onSignOut:onClose}>{forced?"Sign out":"Cancel"}</Button><Button variant="contained" type="submit" disabled={busy}>{busy?"Please wait…":inviting?"Activate account":changing?"Save password":register?"Create workspace":"Sign in"}</Button></DialogActions>
    </form>
  </Dialog>;
}

export default function HappyTummyApp() {
  const [session, setSession] = useState(null);
  const [inviteToken,setInviteToken]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).get("invite"));
  const [dialog,setDialog] = useState(()=>inviteToken?"invite":null);
  const [restoring,setRestoring]=useState(()=>!inviteToken&&hasSavedSession());
  const [restoreError,setRestoreError]=useState(false);
  const [signingOut,setSigningOut] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [notice, setNotice] = useState(()=>window.location.pathname==="/activate"&&!inviteToken?"This activation link is incomplete. Ask your company admin for a new link.":"");
  const openLive=useCallback((data,restored=false)=>{
    setWorkspace("live",{preserveMarker:restored});setRestoring(false);setRestoreError(false);setNotice("");setDialog(data.mustChangePassword?"password":null);
    setSession({mode:"live",id:Date.now(),role:data.role==="manager"?"Manager":"Employee",name:data.name,email:data.email,companyName:data.companyName,companyId:data.companyId,mustChangePassword:data.mustChangePassword,store:createAppStore()});
    if(window.location.hash.startsWith("#invite=")||window.location.pathname==="/activate")window.history.replaceState(null,"","/");
    setInviteToken(null);
    window.scrollTo({top:0,behavior:"auto"});
  },[]);
  const clearInvite=()=>{if(window.location.hash.startsWith("#invite=")||window.location.pathname==="/activate")window.history.replaceState(null,"","/");setInviteToken(null);};
  const clearSession=useCallback(()=>{
    setWorkspace(null);setSession(null);setRestoring(false);setRestoreError(false);
  },[]);
  const home=async()=>{
    if(signingOut)return;
    setSigningOut(true);
    try{if(session?.mode==="live"||hasSavedSession())await logoutWorkspace();}
    catch(err){if(err.response?.status!==401){setNotice("Could not securely sign out. Please retry when your connection is available.");setSigningOut(false);return;}}
    clearSession();setDialog(null);clearInvite();setSigningOut(false);window.scrollTo({top:0,behavior:"auto"});
  };
  useEffect(()=>{
    if(!restoring)return;
    const abort=new AbortController();
    restoreWorkspace(abort.signal).then(data=>{if(!abort.signal.aborted)openLive(data,true);}).catch(err=>{
      if(abort.signal.aborted)return;
      if(err.response?.status===401){clearSession();setNotice("Your session expired. Please sign in again.");setDialog("login");}
      else{setRestoreError(true);setRestoring(false);}
    });
    return ()=>abort.abort();
  },[restoring,openLive,clearSession]);
  useEffect(()=>{
    const install=event=>{event.preventDefault();setDeferredPrompt(event);};
    const checkInvite=()=>{
      const token=new URLSearchParams(window.location.hash.slice(1)).get("invite");
      if(token){setInviteToken(token);setDialog("invite");setRestoring(false);setRestoreError(false);}
    };
    const expired=()=>{clearSession();setNotice("Your workspace session expired. Please sign in again.");setDialog("login");};
    const syncTabs=event=>{
      if(event.key!==sessionMarker && event.key!==null)return;
      if(window.location.pathname==="/activate"||window.location.hash.startsWith("#invite="))return;
      setWorkspace(null,{preserveMarker:true});setSession(null);setDialog(null);setRestoreError(false);
      setRestoring(hasSavedSession());
    };
    const passwordRequired=()=>{setSession(previous=>previous?{...previous,mustChangePassword:true}:previous);setDialog("password");};
    window.addEventListener("storage",syncTabs);window.addEventListener("hashchange",checkInvite);window.addEventListener("beforeinstallprompt",install);window.addEventListener("ht-session-expired",expired);window.addEventListener("ht-password-required",passwordRequired);
    return()=>{window.removeEventListener("storage",syncTabs);window.removeEventListener("hashchange",checkInvite);window.removeEventListener("beforeinstallprompt",install);window.removeEventListener("ht-session-expired",expired);window.removeEventListener("ht-password-required",passwordRequired);};
  },[clearSession]);
  function openDemo(role){setWorkspace("demo");setNotice("");setSession({mode:"demo",role,id:Date.now(),store:createAppStore()});window.scrollTo({top:0,behavior:"auto"});}
  async function install() { if (!deferredPrompt) return; try { await deferredPrompt.prompt(); await deferredPrompt.userChoice; } finally { setDeferredPrompt(null); } }
  return (
    <>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor:"rgba(244,249,255,.94)", backdropFilter:"blur(14px)", borderBottom:"1px solid #dbe7f5", color:"#15365e" }}>
        <Toolbar sx={{ maxWidth:1168, width:"100%", mx:"auto", minHeight:{ xs:68, sm:76 }, justifyContent:"space-between", gap:1, px:{ xs:2, sm:3 } }}>
          <Button color="inherit" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} startIcon={<RestaurantRounded sx={{ color:"#176bc0" }}/>} sx={{ fontSize:{ xs:"1rem", sm:"1.2rem" }, fontWeight:850, p:0, whiteSpace:"nowrap", minWidth:0 }}>Happy Tummy</Button>
          <Stack direction="row" alignItems="center" spacing={1}>
            {deferredPrompt && <Button onClick={install} startIcon={<DownloadRounded/>} sx={{ display:{ xs:"none", sm:"inline-flex" }}}>Install</Button>}
            {session ? <Button onClick={home} disabled={signingOut} startIcon={<ArrowBackRounded/>} size="small" variant="outlined">{session.mode === "live" ? "Sign out" : "Home"}</Button> : <Button disabled={restoring||restoreError} variant="outlined" onClick={() => setDialog("login")} startIcon={<LockRounded/>} size="small">Sign in</Button>}
          </Stack>
        </Toolbar>
      </AppBar>
      {notice && <Alert severity="info" onClose={() => setNotice("")}>{notice}</Alert>}
      {restoring?<Box sx={{display:"grid",placeItems:"center",minHeight:"65vh",gap:1,alignContent:"center"}}><CircularProgress/><Typography color="text.secondary">Restoring your workspace…</Typography></Box>:restoreError?<Container maxWidth="sm" sx={{py:6}}><Alert severity="warning">Your workspace could not be reached. Your session hasn't been discarded.</Alert><Stack direction="row" gap={1} mt={2}><Button variant="contained" onClick={()=>{setRestoreError(false);setRestoring(true);}}>Retry</Button><Button onClick={home}>Sign out</Button></Stack></Container>:!session ? <LandingPage onDemo={openDemo} onLogin={() => setDialog("login")} onRegister={() => setDialog("register")}/> : (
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
      {dialog&&<AccessDialog key={dialog} kind={dialog} forced={dialog==="password"&&!!session?.mustChangePassword} inviteToken={inviteToken} onClose={()=>{if(dialog==="invite"){clearInvite();if(!session&&hasSavedSession())setRestoring(true);}setDialog(null);}} onSignOut={home} onSuccess={openLive} onSwitch={setDialog}/>}
    </>
  );
}
