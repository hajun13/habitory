import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// MongoDB URI가 false인 경우 로컬 스토리지 모드로 사용
const useLocalStorageOnly = MONGODB_URI === 'false';

if (!MONGODB_URI && !useLocalStorageOnly) {
  throw new Error('MONGODB_URI 환경변수를 설정해주세요.');
}

declare global {
  var mongoose: {
    conn: mongoose.Connection | null;
    promise: Promise<mongoose.Connection> | null;
  };
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  // 로컬 스토리지 모드일 경우 대체 연결 객체 반환
  if (useLocalStorageOnly) {
    console.log('⚠️ Local storage mode: MongoDB 연결 없이 로컬 스토리지만 사용합니다.');
    // 로컬 스토리지 연결을 나타내는 더미 객체 반환
    return {
      db: null,
      localStorageMode: true,
    } as any;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    try {
      cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
        console.log('💚 MongoDB 연결 성공');
        return mongoose.connection;
      });
    } catch (error) {
      console.error('🚨 MongoDB 연결 오류:', error);
      throw error;
    }
  }
  
  cached.conn = await cached.promise;
  return cached.conn;
}

export default dbConnect;