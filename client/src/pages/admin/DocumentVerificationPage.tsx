import React, { useState, useEffect, useCallback } from 'react';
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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Visibility,
  CheckCircle,
  Cancel,
  Comment,
  Description,
  PictureAsPdf,
  Image,
  Refresh,
  Download,
} from '@mui/icons-material';
import axios from 'axios';

interface Document {
  id: number;
  userId: number;
  loanApplicationId: number;
  documentType: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  status: 'pending' | 'approved' | 'rejected';
  uploadedAt: Date;
  verifiedAt?: Date;
  verifiedBy?: number;
  comments?: string;
  userName?: string;
  userEmail?: string;
}

const DocumentVerificationPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [filteredDocuments, setFilteredDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewComments, setReviewComments] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/documents', {
        headers: { Authorization: `Bearer ${token}` },
      });

      setDocuments(response.data);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const filterDocuments = useCallback(() => {
    let filtered = documents;

    switch (selectedTab) {
      case 0: // Pending
        filtered = documents.filter(doc => doc.status === 'pending');
        break;
      case 1: // Approved
        filtered = documents.filter(doc => doc.status === 'approved');
        break;
      case 2: // Rejected
        filtered = documents.filter(doc => doc.status === 'rejected');
        break;
      case 3: // All
        filtered = documents;
        break;
    }

    setFilteredDocuments(filtered);
  }, [selectedTab, documents]);

  useEffect(() => {
    filterDocuments();
  }, [filterDocuments]);

  const handleViewDocument = (document: Document) => {
    setSelectedDocument(document);
    setViewDialogOpen(true);
  };

  const handleOpenReviewDialog = (document: Document, action: 'approve' | 'reject') => {
    setSelectedDocument(document);
    setReviewAction(action);
    setReviewComments('');
    setReviewDialogOpen(true);
  };

  const handleReviewDocument = async () => {
    if (!selectedDocument) return;

    try {
      setProcessing(true);
      const token = localStorage.getItem('token');

      await axios.post(
        `/api/admin/documents/${selectedDocument.id}/review`,
        {
          status: reviewAction,
          comments: reviewComments,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess(`Document ${reviewAction}d successfully`);
      setReviewDialogOpen(false);
      setReviewComments('');
      fetchDocuments(); // Refresh list
    } catch (err: any) {
      setError(err.response?.data?.message || `Failed to ${reviewAction} document`);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadDocument = async (document: Document) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/admin/documents/${document.id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = window.document.createElement('a');
      link.href = url;
      link.setAttribute('download', document.fileName);
      window.document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to download document');
    }
  };

  const getDocumentIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) {
      return <PictureAsPdf color="error" />;
    } else if (mimeType.includes('image')) {
      return <Image color="primary" />;
    } else {
      return <Description color="action" />;
    }
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'pending':
        return <Chip label="Pending" color="warning" size="small" />;
      case 'approved':
        return <Chip label="Approved" color="success" size="small" />;
      case 'rejected':
        return <Chip label="Rejected" color="error" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading documents...
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a365d' }}>
          Document Verification
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={fetchDocuments}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {/* Success/Error Messages */}
      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Pending Review
              </Typography>
              <Typography variant="h3" sx={{ color: '#ff9800' }}>
                {documents.filter(d => d.status === 'pending').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Approved
              </Typography>
              <Typography variant="h3" sx={{ color: '#4caf50' }}>
                {documents.filter(d => d.status === 'approved').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Rejected
              </Typography>
              <Typography variant="h3" sx={{ color: '#f44336' }}>
                {documents.filter(d => d.status === 'rejected').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Total Documents
              </Typography>
              <Typography variant="h3" sx={{ color: '#1a365d' }}>
                {documents.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={selectedTab}
          onChange={(_, newValue) => setSelectedTab(newValue)}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label={`Pending (${documents.filter(d => d.status === 'pending').length})`} />
          <Tab label={`Approved (${documents.filter(d => d.status === 'approved').length})`} />
          <Tab label={`Rejected (${documents.filter(d => d.status === 'rejected').length})`} />
          <Tab label="All" />
        </Tabs>
      </Paper>

      {/* Documents Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell>Type</TableCell>
              <TableCell>File Name</TableCell>
              <TableCell>User</TableCell>
              <TableCell>Size</TableCell>
              <TableCell>Uploaded</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredDocuments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography color="text.secondary" sx={{ py: 3 }}>
                    No documents found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredDocuments.map((document) => (
                <TableRow key={document.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getDocumentIcon(document.mimeType)}
                      {document.documentType}
                    </Box>
                  </TableCell>
                  <TableCell>{document.fileName}</TableCell>
                  <TableCell>
                    {document.userName || 'Unknown'}
                    <Typography variant="caption" display="block" color="text.secondary">
                      {document.userEmail}
                    </Typography>
                  </TableCell>
                  <TableCell>{formatFileSize(document.fileSize)}</TableCell>
                  <TableCell>{formatDate(document.uploadedAt)}</TableCell>
                  <TableCell>{getStatusChip(document.status)}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="View">
                      <IconButton
                        size="small"
                        onClick={() => handleViewDocument(document)}
                        color="primary"
                      >
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download">
                      <IconButton
                        size="small"
                        onClick={() => handleDownloadDocument(document)}
                        color="default"
                      >
                        <Download />
                      </IconButton>
                    </Tooltip>
                    {document.status === 'pending' && (
                      <>
                        <Tooltip title="Approve">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenReviewDialog(document, 'approve')}
                            color="success"
                          >
                            <CheckCircle />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Reject">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenReviewDialog(document, 'reject')}
                            color="error"
                          >
                            <Cancel />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    {document.comments && (
                      <Tooltip title={document.comments}>
                        <IconButton size="small" color="info">
                          <Comment />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Document Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Document Preview</DialogTitle>
        <DialogContent>
          {selectedDocument && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Document Type
                  </Typography>
                  <Typography variant="body1">{selectedDocument.documentType}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  {getStatusChip(selectedDocument.status)}
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    File Name
                  </Typography>
                  <Typography variant="body1">{selectedDocument.fileName}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    File Size
                  </Typography>
                  <Typography variant="body1">
                    {formatFileSize(selectedDocument.fileSize)}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Uploaded By
                  </Typography>
                  <Typography variant="body1">
                    {selectedDocument.userName} ({selectedDocument.userEmail})
                  </Typography>
                </Grid>
              </Grid>

              {selectedDocument.mimeType.includes('image') ? (
                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <img
                    src={selectedDocument.filePath}
                    alt={selectedDocument.fileName}
                    style={{ maxWidth: '100%', maxHeight: '500px' }}
                  />
                </Box>
              ) : selectedDocument.mimeType.includes('pdf') ? (
                <Box sx={{ mt: 2, height: '500px' }}>
                  <iframe
                    src={selectedDocument.filePath}
                    width="100%"
                    height="100%"
                    title={selectedDocument.fileName}
                    style={{ border: '1px solid #ddd' }}
                  />
                </Box>
              ) : (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Preview not available for this file type. Please download to view.
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Review Document Dialog */}
      <Dialog open={reviewDialogOpen} onClose={() => setReviewDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {reviewAction === 'approve' ? 'Approve Document' : 'Reject Document'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Are you sure you want to {reviewAction} this document?
          </Typography>
          {selectedDocument && (
            <Box sx={{ mb: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
              <Typography variant="body2">
                <strong>File:</strong> {selectedDocument.fileName}
              </Typography>
              <Typography variant="body2">
                <strong>Type:</strong> {selectedDocument.documentType}
              </Typography>
              <Typography variant="body2">
                <strong>User:</strong> {selectedDocument.userName}
              </Typography>
            </Box>
          )}
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Comments (optional)"
            value={reviewComments}
            onChange={(e) => setReviewComments(e.target.value)}
            placeholder="Add any notes or reasons for this decision..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialogOpen(false)} disabled={processing}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color={reviewAction === 'approve' ? 'success' : 'error'}
            onClick={handleReviewDocument}
            disabled={processing}
          >
            {processing ? <CircularProgress size={24} /> : reviewAction.toUpperCase()}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DocumentVerificationPage;
