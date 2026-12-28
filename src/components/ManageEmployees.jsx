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
  List,
  ListItem,
  ListItemText,
  Typography,
  IconButton,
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
    <Box p={3}>
      {/* Employee List */}
      <Box>
        <Typography
          variant="h6"
          gutterBottom
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Employee List
          <IconButton
            edge="end"
            color="primary"
            onClick={handleClickOpen}
            aria-label="add employee"
            disabled={employeesDataStatus === "loading"}
          >
            <AddIcon />
          </IconButton>
        </Typography>

        {employeesDataStatus === "loading" ? (
          <Box
            height={400}
            display="flex"
            justifyContent="center"
            alignItems="center"
          >
            <CircularProgress size={50} />
          </Box>
        ) : employeesData.length > 0 ? (
          <List
            sx={{
              height: "65vh", // Adjust this height as per your UI needs
              overflowY: "auto", // Enable vertical scrolling
              border: "1px solid #ddd", // Optional: Add a border for better UI distinction
              borderRadius: "4px",
              padding: "8px",
            }}
          >
            {employeesData.map((employee, index) => (
              <ListItem key={index} divider>
                <ListItemText primary={employee?.name} secondary={!demo ? (employee.hasAccess ? "Login configured" : "No login yet") : undefined} />
                {!demo && <Button size="small" onClick={() => { setAccess(employee); setPassword(""); setAccessError(""); }}>{employee.hasAccess ? "Reset access" : "Set password"}</Button>}
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography color="textSecondary">No employees added yet.</Typography>
        )}
      </Box>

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

