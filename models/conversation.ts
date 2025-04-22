import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage {
  role: 'user' | 'system' | 'model';
  content: string;
  timestamp: Date;
}

export interface IConversation extends Document {
  sessionId: string;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
  lastActivity: Date;
  metadata?: {
    userAgent?: string;
    ipAddress?: string;
    referrer?: string;
    [key: string]: any;
  };
}

const MessageSchema = new Schema<IMessage>({
  role: {
    type: String,
    required: true,
    enum: ['user', 'system', 'model']
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const ConversationSchema = new Schema<IConversation>(
  {
    sessionId: {
      type: String,
      required: true,
      index: true
    },
    messages: [MessageSchema],
    lastActivity: {
      type: Date,
      default: Date.now
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

// Create TTL index on lastActivity to automatically expire old conversations
ConversationSchema.index({ lastActivity: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 }); // 30 days

// Use existing model if it exists, otherwise create a new one
export default mongoose.models.Conversation || 
  mongoose.model<IConversation>('Conversation', ConversationSchema);
