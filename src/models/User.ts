// src/models/User.ts
import mongoose, { Schema, model, models, Document } from 'mongoose';
import type { BaseUser, StudentUser, TutorUser, UserRole } from '@/lib/types';

// Add password field to the database interface (backend only)
interface IUserDocument extends Omit<BaseUser, 'id'>, Document {
  password: string; // This field exists in the database
  _id: mongoose.Types.ObjectId;
  // Transform _id to id for frontend compatibility
  id: string;
}

interface IStudentDocument extends Omit<StudentUser, 'id'| 'role'>, IUserDocument {
  program: string;
  level: string;
  difficultSubjects: string[];
}

interface ITutorDocument extends Omit<TutorUser, 'id'| 'role'>, IUserDocument {
  teachableSubjects: string[];
  experience: string;
  availability: string;
  bio?: string;
}

const UserSchema = new Schema<IUserDocument>({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true }, // Add password field
  role: { type: String, enum: ['student', 'tutor', 'admin'], required: true },
  avatarUrl: { type: String },
}, {
  timestamps: true,
  discriminatorKey: 'role',
  // Transform _id to id for frontend compatibility
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  },
  toObject: {
    transform: function(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

const StudentSchema = new Schema<IStudentDocument>({
  program: { type: String, default: '' },
  level: { type: String, default: '' },
  difficultSubjects: { type: [String], default: [] },
});

const TutorSchema = new Schema<ITutorDocument>({
  teachableSubjects: { type: [String], default: [] },
  experience: { type: String, default: '' },
  availability: { type: String, default: '' },
  bio: { type: String, default: '' },
});

// Check if the model already exists before defining it
const UserModel = models.User || model<IUserDocument>('User', UserSchema);

// Discriminators allow for different schemas based on the 'role' field
const StudentModel = UserModel.discriminators?.Student || UserModel.discriminator<IStudentDocument>('student', StudentSchema);
const TutorModel = UserModel.discriminators?.Tutor || UserModel.discriminator<ITutorDocument>('tutor', TutorSchema);

export { UserModel, StudentModel, TutorModel };
export type { IUserDocument, IStudentDocument, ITutorDocument };