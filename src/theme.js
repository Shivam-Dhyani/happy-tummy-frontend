import { createTheme } from "@mui/material/styles";
export default createTheme({
  palette: { primary:{main:"#17674f",dark:"#104e3c",contrastText:"#FFFFFF"}, secondary:{ main:"#a26620", contrastText:"#FFFFFF" }, background:{default:"#f9f7ef",paper:"#ffffff"}, text:{primary:"#143a32",secondary:"#52665d"}, success:{main:"#247c59"} },
  typography:{ fontFamily:'"Inter", "Segoe UI", system-ui, sans-serif', button:{textTransform:"none",fontWeight:750}, h6:{fontWeight:750} },
  shape:{borderRadius:16},
  components:{
    MuiButton:{styleOverrides:{root:{borderRadius:100,minHeight:42, paddingInline:18}}},
    MuiCard:{styleOverrides:{root:{borderRadius:22,border:"1px solid #dce7dc",boxShadow:"0 8px 26px #183d3010"}}},
    MuiPaper:{styleOverrides:{rounded:{borderRadius:20}}},
    MuiToggleButton:{styleOverrides:{root:{textTransform:"none",fontWeight:700}}},
    MuiBottomNavigation:{styleOverrides:{root:{boxShadow:"0 -8px 24px #143a3210",paddingBottom:"env(safe-area-inset-bottom)"}}},
  }
});
