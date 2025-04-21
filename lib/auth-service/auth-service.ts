import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/db/mongodb';
import User from '@/models/User';
import { userService } from '@/lib/local-storage/mock-db';

/**
 * 사용자 인증 관련 서비스
 */
export const authService = {
  /**
   * 새 사용자 등록
   */
  async registerUser(email: string, name: string, password: string) {
    const db = await dbConnect();
    const useLocalStorage = db.localStorageMode === true;
    
    // 이메일 중복 확인
    const existingUser = useLocalStorage
      ? await userService.findUserByEmail(email)
      : await User.findOne({ email });
      
    if (existingUser) {
      throw new Error('이미 사용 중인 이메일입니다.');
    }
    
    // 비밀번호 해싱 (일관된 솔트 라운드 적용)
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // 사용자 생성
    if (useLocalStorage) {
      return await userService.createUser({
        email,
        name,
        password: hashedPassword
      });
    } else {
      return await User.create({
        email,
        name,
        password: hashedPassword
      });
    }
  },
  
  /**
   * 사용자 로그인 및 토큰 생성
   */
  async loginUser(email: string, password: string) {
    const db = await dbConnect();
    const useLocalStorage = db.localStorageMode === true;
    
    // 사용자 찾기
    const user = useLocalStorage
      ? await userService.findUserByEmail(email)
      : await User.findOne({ email });
    
    if (!user) {
      throw new Error('이메일 또는 비밀번호가 잘못되었습니다.');
    }
    
    // 비밀번호 확인
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      throw new Error('이메일 또는 비밀번호가 잘못되었습니다.');
    }
    
    // JWT 토큰 생성
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );
    
    return {
      user,
      token
    };
  },
  
  /**
   * 사용자 ID로 사용자 정보 조회
   */
  async getUserById(userId: string) {
    const db = await dbConnect();
    const useLocalStorage = db.localStorageMode === true;
    
    return useLocalStorage
      ? await userService.findUserById(userId)
      : await User.findById(userId).select('-password');
  }
};
