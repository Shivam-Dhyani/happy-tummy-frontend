/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Chip,
  Stack,
  Alert,
  Typography,
  CircularProgress,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useDispatch, useSelector } from "react-redux";
import axiosService from "../utils/axiosConfig";
import { addEmployee, getEmployees } from "../redux/thunks/allThunk";

const ManageEmployees = ({ demo }) => {
  const dispatch = useDispatch();
  const { employeesData, employeesDataStatus, addEmployeeDataStatus } =
    useSelector((state) => state.all);
  const [open, setOpen] = useState(false); // State to handle dialog open/close
  const [employeeName, setEmployeeName] = useState(""); // State to manage the employee name

  const [access, setAccess] = useState(null);
  const [password, setPassword] = useState("");
  const [accessError, setAccessError] = useState("");
  const [saving, setSaving] = useState(false);
  const saveAccess = async () => {
    setSaving(true); setAccessError("");
    try { await axiosService.put(`/employees/${access._id}/access`, { password }); setAccess(null); setPassword(""); dispatch(getEmployees()); }
    catch (err) { setAccessError(err.response?.data?.error || "Unable to update access."); }
    finally { setSaving(false); }
  };
  // Function to open dialog
  const handleClickOpen = () => setOpen(true);

  // Function to close dialog
  const handleClose = () => {
    setOpen(false);
    setEmployeeName(""); // Clear input field after closing the dialog
  };

  // Function to handle employee addition
  const handleAddEmployee = () => {
    if (employeeName.trim()) {
      // Only add non-empty employee names
      const addEmployeePayload = { name: employeeName.trim() };
      dispatch(addEmployee(addEmployeePayload));
    }
  };

  useEffect(() => {
    if (addEmployeeDataStatus === "success") {
      setEmployeeName(""); // Clear input field after adding
      setOpen(false); // Close dialog
    }
  }, [addEmployeeDataStatus]);

  return (
    <Box p={{xs:2,sm:3}}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} flexWrap="wrap" mb={2}>
        <Box><Typography variant="h5" component="h2">Employees</Typography><Typography variant="body2" color="text.secondary">Manage your team and workspace access.</Typography></Box>
        <Button variant="contained" startIcon={<AddIcon/>} onClick={handleClickOpen}>Add employee</Button>
      </Stack>
      {employeesDataStatus === "loading" ? <Box sx={{py:5,textAlign:"center"}}><CircularProgress/></Box> :
      employeesDataStatus === "failed" ? <Alert severity="warning" action={<Button onClick={()=>dispatch(getEmployees())}>Retry</Button>}>Unable to load employees.</Alert> :
      <>
        <div className="ht-stat-grid"><div className="ht-stat"><span>Team members</span><strong>{employeesData.length}</strong></div><div className="ht-stat"><span>Login configured</span><strong>{demo ? "—" : employeesData.filter(e=>e.hasAccess).length}</strong></div><div className="ht-stat"><span>Not configured</span><strong>{demo ? "—" : employeesData.filter(e=>!e.hasAccess).length}</strong></div></div>
        <div className="ht-list">{employeesData.length ? employeesData.map(employee=><div className="ht-order-row" key={employee._id}><span className="ht-avatar">{employee.name.slice(0,2).toUpperCase()}</span><div><strong>{employee.name}</strong><small>{demo ? "Sample employee" : employee.hasAccess ? "Login configured" : "No login yet"}</small></div>{demo ? <Chip size="small" label="Demo" variant="outlined"/> : <Button size="small" onClick={()=>{setAccess(employee);setPassword("");setAccessError("");}}>{employee.hasAccess?"Reset access":"Set password"}</Button>}</div>) : <div className="ht-empty"><Typography fontWeight={700}>Your team is empty</Typography><Typography variant="body2">Add employees to start managing lunches.</Typography></div>}</div>
      </>}
      <Dialog open={!!access} onClose={() => { if (!saving) { setAccess(null); setPassword(""); } }} fullWidth maxWidth="xs">
        <DialogTitle>Set login for {access?.name}</DialogTitle>
        <DialogContent><Typography color="text.secondary">Give this password privately to the employee. They sign in using their exact employee name and this password.</Typography><TextField fullWidth type="password" label="New password (12+ characters)" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} sx={{ mt:2 }}/>{accessError && <Typography color="error">{accessError}</Typography>}</DialogContent>
        <DialogActions><Button disabled={saving} onClick={() => { setAccess(null); setPassword(""); }}>Cancel</Button><Button disabled={saving || password.length < 12} onClick={saveAccess} variant="contained">Save password</Button></DialogActions>
      </Dialog>
      {/* Dialog for adding employee */}
      <Dialog open={open} onClose={handleClose} fullWidth>
        <DialogTitle bgcolor="#F0F0F0">Add Employee</DialogTitle>
        <DialogContent dividers>
          <TextField
            autoFocus
            margin="dense"
            id="employeeName"
            label="Employee Name"
            type="text"
            fullWidth
            variant="outlined"
            disabled={addEmployeeDataStatus === "loading"}
            value={employeeName}
            onChange={(e) => setEmployeeName(e.target.value)} // Handle input change
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="secondary" variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleAddEmployee}
            color="primary"
            variant="contained"
            disabled={
              !employeeName.trim() || addEmployeeDataStatus === "loading"
            }
          >
            {addEmployeeDataStatus === "loading" && (
              <Box mr={1} display="flex" justifyContent="center">
                <CircularProgress color="secondary" size={20} />
              </Box>
            )}
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ManageEmployees;

