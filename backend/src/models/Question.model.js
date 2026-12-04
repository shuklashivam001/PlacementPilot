import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  seedKey: { type: String, unique: true, sparse: true, index: true },
  type: { type: String, enum: ['aptitude', 'technical'], required: true, index: true },
  topic: { type: String, required: true, trim: true, maxlength: 80, index: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  text: { type: String, required: true, trim: true, maxlength: 1200 },
  options: { type: [String], required: true, validate: (items) => items.length === 4 },
  correctIndex: { type: Number, required: true, min: 0, max: 3 },
  explanation: { type: String, required: true, trim: true, maxlength: 1000 },
  tags: { type: [String], default: [], validate: (items) => items.length <= 10 },
}, { timestamps: true });

questionSchema.index({ type: 1, topic: 1, difficulty: 1 });

export default mongoose.models.Question || mongoose.model('Question', questionSchema);
