/* eslint-disable react/prop-types */
import { useState } from "react";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import VisibilityRounded from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRounded from "@mui/icons-material/VisibilityOffRounded";

// Each field owns its visibility and returns to masked whenever it is remounted.
export default function PasswordField({ label = "Password", InputProps, ...props }) {
  const [visible, setVisible] = useState(false);
  const action = `${visible ? "Hide" : "Show"} ${String(label).toLowerCase()}`;
  return (
    <TextField
      {...props}
      label={label}
      type={visible ? "text" : "password"}
      InputProps={{
        ...InputProps,
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              type="button"
              aria-label={action}
              aria-pressed={visible}
              title={action}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setVisible((previous) => !previous)}
              edge="end"
              sx={{color:"text.secondary",width:44,height:44}}
              disabled={props.disabled}
            >
              {visible ? <VisibilityOffRounded /> : <VisibilityRounded />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}
