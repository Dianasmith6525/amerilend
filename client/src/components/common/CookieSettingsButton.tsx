import React, { useState } from 'react';
import { Button } from '@mui/material';
import { Settings } from '@mui/icons-material';
import CookieSettingsModal from './CookieSettingsModal';

interface CookieSettingsButtonProps {
  variant?: 'text' | 'outlined' | 'contained';
  size?: 'small' | 'medium' | 'large';
  color?: 'inherit' | 'primary' | 'secondary';
  sx?: any;
}

const CookieSettingsButton: React.FC<CookieSettingsButtonProps> = ({
  variant = 'text',
  size = 'small',
  color = 'inherit',
  sx = {}
}) => {
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        color={color}
        startIcon={<Settings sx={{ fontSize: '16px' }} />}
        onClick={handleClick}
        sx={{
          textTransform: 'none',
          fontSize: '0.875rem',
          ...sx
        }}
      >
        Cookie Settings
      </Button>
      
      <CookieSettingsModal
        open={open}
        onClose={handleClose}
      />
    </>
  );
};

export default CookieSettingsButton;