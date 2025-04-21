import mongoose from 'mongoose';

export interface IHabit {
  _id: string;
  userId: string;
  name: string;
  description?: string;
  color: string;
  frequency: number[]; // 요일 (0-6: 일-토)
  createdAt: Date;
  completedDates: Date[]; // 완료한 날짜 목록
}

const HabitSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String 
  },
  color: { 
    type: String, 
    required: true 
  },
  frequency: [{ 
    type: Number, 
    enum: [0, 1, 2, 3, 4, 5, 6] 
  }],
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  completedDates: [{ 
    type: Date 
  }]
});

export default mongoose.models.Habit || mongoose.model('Habit', HabitSchema);