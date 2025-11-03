import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Button,
  Card,
  CardContent,
  Chip,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Upload,
  Description,
  Delete,
  Visibility,
  CloudUpload,
  CheckCircle,
  Pending,
} from '@mui/icons-material';
import axios from 'axios';

interface Document {
  id: string;
  documentType: string;
  fileName: string;
  fileSize: number;
  status: string;
  uploadedAt: string;
}

const DocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/documents');
      setDocuments(response.data);
    } catch (err: any) {
      setError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
      setOpenDialog(true);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !documentType) {
      setError('Please select a file and document type');
      return;
    }

    const formData = new FormData();
    formData.append('document', selectedFile);
    formData.append('documentType', documentType);

    try {
      setUploading(true);
      setError('');
      await axios.post('/api/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setSuccess('Document uploaded successfully!');
      setOpenDialog(false);
      setSelectedFile(null);
      setDocumentType('');
      fetchDocuments();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await axios.delete(`/api/documents/${documentId}`);
      setSuccess('Document deleted successfully');
      fetchDocuments();
    } catch (err: any) {
      setError('Failed to delete document');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getDocumentTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      id: 'Government ID',
      proof_of_income: 'Proof of Income',
      bank_statement: 'Bank Statement',
      tax_return: 'Tax Return',
      employment_verification: 'Employment Verification',
      other: 'Other Document',
    };
    return labels[type] || type;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'verified':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading documents...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ color: '#1a365d', fontWeight: 'bold' }}>
            My Documents
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Upload and manage your loan application documents
          </Typography>
        </Box>
        <Button
          variant="contained"
          component="label"
          startIcon={<Upload />}
          sx={{
            bgcolor: '#1a365d',
            '&:hover': { bgcolor: '#2d4a7c' },
          }}
        >
          Upload Document
          <input
            type="file"
            hidden
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={handleFileSelect}
          />
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Required Documents Card */}
      <Card sx={{ mb: 4, bgcolor: '#f8f9fa' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ color: '#1a365d' }}>
            Required Documents
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            To process your loan application, please upload the following documents:
          </Typography>
          <List dense>
            <ListItem>
              <ListItemIcon>
                <Description color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Government-issued ID"
                secondary="Driver's license, passport, or state ID"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Description color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Proof of Income"
                secondary="Recent pay stubs or W-2 forms"
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <Description color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Bank Statements"
                secondary="Last 2-3 months of bank statements"
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      {/* Uploaded Documents */}
      {documents.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <CloudUpload sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No documents uploaded yet
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Upload your documents to help us process your loan application faster
          </Typography>
          <Button
            variant="contained"
            component="label"
            startIcon={<Upload />}
            sx={{
              mt: 2,
              bgcolor: '#1a365d',
              '&:hover': { bgcolor: '#2d4a7c' },
            }}
          >
            Upload Your First Document
            <input
              type="file"
              hidden
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileSelect}
            />
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {documents.map((doc) => (
            <Grid item xs={12} key={doc.id}>
              <Card>
                <CardContent>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item>
                      <Description sx={{ fontSize: 40, color: '#1a365d' }} />
                    </Grid>
                    <Grid item xs>
                      <Typography variant="h6">
                        {getDocumentTypeLabel(doc.documentType)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {doc.fileName} • {formatFileSize(doc.fileSize)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}
                      </Typography>
                    </Grid>
                    <Grid item>
                      <Chip
                        icon={doc.status === 'verified' ? <CheckCircle /> : <Pending />}
                        label={doc.status.toUpperCase()}
                        color={getStatusColor(doc.status) as any}
                        size="small"
                      />
                    </Grid>
                    <Grid item>
                      <IconButton
                        color="primary"
                        onClick={() => window.open(`/api/documents/${doc.id}/download`, '_blank')}
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDelete(doc.id)}
                      >
                        <Delete />
                      </IconButton>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Upload Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Document</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {selectedFile && (
              <Alert severity="info" sx={{ mb: 3 }}>
                Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </Alert>
            )}
            <FormControl fullWidth>
              <InputLabel>Document Type</InputLabel>
              <Select
                value={documentType}
                label="Document Type"
                onChange={(e) => setDocumentType(e.target.value)}
              >
                <MenuItem value="id">Government ID</MenuItem>
                <MenuItem value="proof_of_income">Proof of Income</MenuItem>
                <MenuItem value="bank_statement">Bank Statement</MenuItem>
                <MenuItem value="tax_return">Tax Return</MenuItem>
                <MenuItem value="employment_verification">Employment Verification</MenuItem>
                <MenuItem value="other">Other Document</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleUpload}
            variant="contained"
            disabled={uploading || !documentType}
            sx={{
              bgcolor: '#1a365d',
              '&:hover': { bgcolor: '#2d4a7c' },
            }}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DocumentsPage;