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
import { setWorkspace, loginWorkspace } from "../utils/axiosConfig";
import { resetDemo } from "../utils/demoApi";

function Workspace({ session }) {
  const dispatch = useDispatch();
  const status = useSelector(state => state.all.employeesDataStatus);
  useEffect(() => { dispatch(getEmployees()); }, [dispatch]);
  return (
    <Container maxWidth="lg" sx={{ pt: 0, pb: 6 }}>
      {status === "loading" || status === "idle" ? <Box sx={{ display:"grid", placeItems:"center", minHeight:220, gap:2 }}><CircularProgress/><Typography>Getting your workspace ready…</Typography></Box> :
        status === "failed" ? <Alert severity="warning" action={<Button onClick={() => dispatch(getEmployees())}>Retry</Button>}>Could not connect to the workspace. Try again in a moment.</Alert> :
        <Suspense fallback={<Box sx={{ p:4, textAlign:"center" }}><CircularProgress/></Box>}>{session.role === "Manager" ? <ManagerSection demo={session.mode === "demo"}/> : <EmployeeSection demo={session.mode === "demo"}/>}</Suspense>}
    </Container>
  );
}

function LoginDialog({ open, onClose, onSuccess }) {
  const [role, setRole] = useState("manager");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setError(""); setBusy(true);
    try {
      const session = await loginWorkspace({ role, name, password });
      setPassword("");
      onSuccess(session);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to connect. Please try again in a moment.");
    } finally { setBusy(false); }
  }
  function close() {
    if (busy) return;
    setPassword(""); setError(""); onClose();
  }
  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <form onSubmit={submit}>
        <DialogTitle sx={{ fontWeight:800 }}>Sign in to your workspace</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{ mb:2 }}>For your team’s real menus and orders. Public demos stay separate.</Typography>
          <ToggleButtonGroup value={role} exclusive fullWidth onChange={(_, value) => { if (value) { setRole(value); setError(""); } }} sx={{ mb:2 }} aria-label="Account type">
            <ToggleButton value="manager">Manager</ToggleButton><ToggleButton value="employee">Employee</ToggleButton>
          </ToggleButtonGroup>
          {role === "employee" && <TextField fullWidth required label="Employee name" autoComplete="username" value={name} onChange={e => setName(e.target.value)} margin="normal"/>}
          <TextField fullWidth required type="password" label="Password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} margin="normal"/>
          {error && <Alert sx={{ mt:1 }} severity="error">{error}</Alert>}
          {busy && <Typography variant="caption" color="text.secondary">Connecting to the live backend. A sleeping server may take a moment.</Typography>}
        </DialogContent>
        <DialogActions sx={{ p:2 }}>
          <Button disabled={busy} onClick={close}>Cancel</Button><Button variant="contained" type="submit" disabled={busy || !password || (role === "employee" && !name.trim())}>{busy ? "Signing in…" : "Sign in"}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default function HappyTummyApp() {
  const [session, setSession] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [notice, setNotice] = useState("");
  const home = () => { setWorkspace(null); setSession(null); window.scrollTo({ top:0, behavior:"auto" }); };
  useEffect(() => {
    const install = event => { event.preventDefault(); setDeferredPrompt(event); };
    const expired = () => { setWorkspace(null); setSession(null); setNotice("Your workspace session expired. Please sign in again."); setLoginOpen(true); };
    window.addEventListener("beforeinstallprompt", install);
    window.addEventListener("ht-session-expired", expired);
    return () => { window.removeEventListener("beforeinstallprompt", install); window.removeEventListener("ht-session-expired", expired); };
  }, []);
  function openDemo(role) { setWorkspace("demo"); setNotice(""); setSession({ mode:"demo", role, id:Date.now(), store:createAppStore() }); window.scrollTo({ top:0, behavior:"auto" }); }
  function openLive(data) { setWorkspace("live", data.token); setNotice(""); setLoginOpen(false); setSession({ mode:"live", id:Date.now(), role:data.role === "manager" ? "Manager" : "Employee", name:data.name, store:createAppStore() }); window.scrollTo({ top:0, behavior:"auto" }); }
  async function install() { if (!deferredPrompt) return; try { await deferredPrompt.prompt(); await deferredPrompt.userChoice; } finally { setDeferredPrompt(null); } }
  return (
    <>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor:"rgba(244,249,255,.94)", backdropFilter:"blur(14px)", borderBottom:"1px solid #dbe7f5", color:"#15365e" }}>
        <Toolbar sx={{ maxWidth:1168, width:"100%", mx:"auto", minHeight:{ xs:68, sm:76 }, justifyContent:"space-between", gap:1, px:{ xs:2, sm:3 } }}>
          <Button color="inherit" onClick={home} startIcon={<RestaurantRounded sx={{ color:"#176bc0" }}/>} sx={{ fontSize:{ xs:"1rem", sm:"1.2rem" }, fontWeight:850, p:0, whiteSpace:"nowrap", minWidth:0 }}>Happy Tummy</Button>
          <Stack direction="row" alignItems="center" spacing={1}>
            {deferredPrompt && <Button onClick={install} startIcon={<DownloadRounded/>} sx={{ display:{ xs:"none", sm:"inline-flex" }}}>Install</Button>}
            {session ? <Button onClick={home} startIcon={<ArrowBackRounded/>} size="small" variant="outlined">{session.mode === "live" ? "Sign out" : "Home"}</Button> : <Button variant="outlined" onClick={() => setLoginOpen(true)} startIcon={<LockRounded/>} size="small">Sign in</Button>}
          </Stack>
        </Toolbar>
      </AppBar>
      {notice && <Alert severity="info" onClose={() => setNotice("")}>{notice}</Alert>}
      {!session ? <LandingPage onDemo={openDemo} onLogin={() => setLoginOpen(true)}/> : (
        <div className="ht-app">
          <Container maxWidth="lg" sx={{ pt:3 }}>
            <Box className="ht-workspace-head">
              <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                <Box><Chip label={session.mode === "demo" ? "Interactive demo · fictional data" : "Private workspace"} color={session.mode === "demo" ? "secondary" : "success"} size="small"/><Typography variant="h4" sx={{ mt:1,fontWeight:800, letterSpacing:"-.045em" }}>{session.role === "Manager" ? "Manager workspace" : "Order your tiffin"}</Typography>{session.name && <Typography color="text.secondary">Welcome, {session.name}</Typography>}</Box>
                {session.mode === "demo" && <Stack spacing={1}><ToggleButtonGroup size="small" exclusive value={session.role} onChange={(_, role) => role && openDemo(role)} aria-label="Demo role"><ToggleButton value="Employee">Employee</ToggleButton><ToggleButton value="Manager">Manager</ToggleButton></ToggleButtonGroup><Button size="small" onClick={() => { resetDemo(); openDemo(session.role); }}>Reset sample data</Button></Stack>}
              </Stack>
            </Box>
          </Container>
          <Provider store={session.store} key={session.id}><Workspace session={session}/></Provider>
        </div>
      )}
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} onSuccess={openLive}/>
    </>
  );
}
