import { createTheme } from "@mui/material/styles";
export default createTheme({
  palette: { primary:{main:"#176bc0",dark:"#0c4d9a",light:"#e7f2ff",contrastText:"#FFFFFF"}, secondary:{main:"#145fac",contrastText:"#FFFFFF"}, background:{default:"#f4f9ff",paper:"#ffffff"}, text:{primary:"#15365e",secondary:"#526483"}, success:{main:"#247c59"}, divider:"#dbe7f5" },
  typography:{fontFamily:'"Inter", "Segoe UI", system-ui, sans-serif',button:{textTransform:"none",fontWeight:750},h4:{fontWeight:850,letterSpacing:"-.045em"},h5:{fontWeight:800,letterSpacing:"-.035em"},h6:{fontWeight:800,letterSpacing:"-.025em"}},
  shape:{borderRadius:18},
  components:{
    MuiButton:{styleOverrides:{root:{borderRadius:100,minHeight:44,paddingInline:18},contained:{boxShadow:"0 8px 20px #176bc024"}}},
    MuiCard:{styleOverrides:{root:{borderRadius:24,border:"1px solid #dbe7f5",boxShadow:"0 10px 30px #1649740c"}}},
    MuiPaper:{styleOverrides:{rounded:{borderRadius:22}}},
    MuiOutlinedInput:{styleOverrides:{root:{borderRadius:16,backgroundColor:"#ffffff"}}},
    MuiToggleButton:{styleOverrides:{root:{textTransform:"none",fontWeight:700}}},
    MuiBottomNavigation:{styleOverrides:{root:{boxShadow:"0 -8px 24px #16497415",paddingBottom:"env(safe-area-inset-bottom)"}}},
  }
});
