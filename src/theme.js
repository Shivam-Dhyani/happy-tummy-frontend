import { createTheme } from "@mui/material/styles";
export default createTheme({
  palette: { primary:{main:"#176bc0",dark:"#0c4d9a",light:"#e7f2ff",contrastText:"#FFFFFF"}, secondary:{main:"#145fac",contrastText:"#FFFFFF"}, background:{default:"#f4f9ff",paper:"#ffffff"}, text:{primary:"#15365e",secondary:"#526483"}, success:{main:"#247c59"}, divider:"#dbe7f5" },
  typography:{fontFamily:'"Inter", "Segoe UI", system-ui, sans-serif',button:{textTransform:"none",fontWeight:750},h4:{fontWeight:850,letterSpacing:"-.045em"},h5:{fontWeight:800,letterSpacing:"-.035em"},h6:{fontWeight:800,letterSpacing:"-.025em"}},
  shape:{borderRadius:18},
  components:{
    MuiButton:{styleOverrides:{root:{borderRadius:100,minHeight:44,paddingInline:18},contained:{boxShadow:"0 8px 20px #176bc024"}}},
    MuiCard:{styleOverrides:{root:{borderRadius:24,border:"1px solid #dbe7f5",boxShadow:"0 10px 30px #1649740c"}}},
    MuiPaper:{styleOverrides:{rounded:{borderRadius:22}}},
    MuiDialog:{styleOverrides:{paper:({theme})=>({
      borderRadius:24, margin:24, maxHeight:"calc(100% - 48px)", width:"calc(100% - 48px)",
      overflow:"hidden", "& > form":{display:"flex",flexDirection:"column",minHeight:0,margin:0},
      [theme.breakpoints.down("sm")]:{margin:16,width:"calc(100% - 32px)",maxHeight:"calc(100% - 32px)",borderRadius:22}
    })}},
    MuiDialogTitle:{styleOverrides:{root:({theme})=>({fontWeight:800,flexShrink:0,padding:"24px 28px 18px",borderBottom:"1px solid #e3edf8",[theme.breakpoints.down("sm")]:{padding:"20px 20px 16px"}})}},
    MuiDialogContent:{styleOverrides:{root:({theme})=>({padding:"20px 28px","&&":{paddingTop:20},minHeight:0,overflowY:"auto",overscrollBehavior:"contain",[theme.breakpoints.down("sm")]:{padding:"18px 20px","&&":{paddingTop:18}}})}},
    MuiDialogActions:{styleOverrides:{root:({theme})=>({padding:"16px 28px 22px",borderTop:"1px solid #e3edf8",flexShrink:0,gap:12,flexWrap:"wrap","& > :not(:first-of-type)":{marginLeft:0},[theme.breakpoints.down("sm")]:{padding:"14px 20px 18px",gap:8}})}},
    MuiOutlinedInput:{styleOverrides:{root:{borderRadius:16,backgroundColor:"#ffffff"}}},
    MuiToggleButton:{styleOverrides:{root:{textTransform:"none",fontWeight:700}}},
    MuiBottomNavigation:{styleOverrides:{root:{boxShadow:"0 -8px 24px #16497415",paddingBottom:"env(safe-area-inset-bottom)"}}},
  }
});
