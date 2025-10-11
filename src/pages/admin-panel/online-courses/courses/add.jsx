import { useCallback, useEffect, useState } from 'react';

// material-ui
import { styled } from '@mui/material/styles';
import Button from '@mui/material/Button';
import CardMedia from '@mui/material/CardMedia';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Select from '@mui/material/Select';
import Box from '@mui/material/Box';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// third-party
import { useDropzone } from 'react-dropzone';

// project-imports
import MainCard from 'components/MainCard';
import { APP_DEFAULT_PATH } from 'config';

// assets
import { DocumentUpload, Trash } from 'iconsax-reactjs';

const DropzoneContainer = styled(Box)(({ theme }) => ({
  border: '2px dashed',
  borderColor: theme.palette.secondary[500],
  height: 120,
  borderRadius: '8px',
  padding: '20px',
  display: 'flex',
  gap: 8,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette.background.default,
  color: theme.palette.text.secondary,
  cursor: 'pointer',
  '&:hover': { color: theme.palette.primary.main }
}));

// ==============================|| COURSE - ADD ||============================== //

export default function CoursesAddPage() {
  const [status, setStatus] = useState('Deactive');

  const handleChange = (event) => {
    setStatus(event.target.value);
  };

  const [uploadedFile, setUploadedFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setUploadedFile(file);
      setPreview(URL.createObjectURL(file)); // Create preview URL
    }
  }, []);

  useEffect(() => {
    // Cleanup preview URL when component unmounts or file changes
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 'image/*': [] }
  });

  const onRemove = () => {
    setPreview(null);
  };

  return (
    <>
      <MainCard title="Add Course" contentSX={{ p: 2.5 }}>
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel htmlFor="course-name">Course Name</InputLabel>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel htmlFor="course-code">Course Code</InputLabel>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel>Start From</InputLabel>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
              </LocalizationProvider>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel htmlFor="course-duration">Course Duration</InputLabel>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel htmlFor="course-price">Course Price</InputLabel>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel htmlFor="teacher-name">Teacher Name</InputLabel>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel htmlFor="max-student">Maximum Students</InputLabel>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel>Course Status</InputLabel>
              <Select value={status} onChange={handleChange}>
                <MenuItem value="Deactive">Deactive</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
              </Select>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Stack sx={{ gap: 1 }}>
              <InputLabel htmlFor="course-details">Course Details</InputLabel>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DropzoneContainer {...getRootProps()} sx={{ justifyContent: preview ? 'space-between' : 'center' }}>
              {preview ? (
                <CardMedia
                  component="img"
                  alt={uploadedFile?.name}
                  src={preview}
                  sx={{ borderRadius: 8, width: 80, height: 80, objectFit: 'cover' }}
              ) : (
                <>
                  <Typography variant="body1">Choose Photo</Typography>
              )}
              {preview && preview.length > 0 && (
                <Stack direction="row" sx={{ position: 'relative', top: -36 }}>
                  <IconButton color="error" onClick={onRemove}>
                  </IconButton>
                </Stack>
              )}
            </DropzoneContainer>
          </Grid>
          <Grid size={12} sx={{ textAlign: 'end' }}>
            <Button variant="contained">Create Course</Button>
          </Grid>
        </Grid>
      </MainCard>
  );
}
