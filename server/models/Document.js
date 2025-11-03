module.exports = (sequelize, DataTypes) => {
  const Document = sequelize.define('Document', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    applicationId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'loan_applications',
        key: 'id'
      }
    },
    documentType: {
      type: DataTypes.ENUM(
        'identity',
        'income',
        'bank_statement',
        'tax_return',
        'employment_verification',
        'credit_report',
        'collateral_documents',
        'other'
      ),
      allowNull: false
    },
    fileName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    originalName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    mimeType: {
      type: DataTypes.STRING,
      allowNull: false
    },
    filePath: {
      type: DataTypes.STRING,
      allowNull: false
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    verifiedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('uploaded', 'processing', 'verified', 'rejected'),
      defaultValue: 'uploaded'
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true
    }
  }, {
    tableName: 'documents',
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['application_id']
      },
      {
        fields: ['document_type']
      },
      {
        fields: ['status']
      }
    ]
  });

  return Document;
};