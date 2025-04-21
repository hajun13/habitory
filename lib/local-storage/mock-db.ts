// 개발 모드에서만 사용하는 임시 메모리 기반 DB
// 실제 MongoDB 연결이 설정되지 않은 경우를 위한 백업 솔루션입니다.

// 사용자 데이터 저장소
let users: any[] = [];

// 습관 데이터 저장소
let habits: any[] = [];

// 사용자 관련 함수
export const userService = {
  // 사용자 생성
  async createUser(userData: any) {
    const userId = `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newUser = { 
      _id: userId,
      ...userData,
      createdAt: new Date()
    };
    users.push(newUser);
    return newUser;
  },

  // 이메일로 사용자 찾기
  async findUserByEmail(email: string) {
    return users.find(user => user.email === email) || null;
  },

  // ID로 사용자 찾기
  async findUserById(id: string) {
    return users.find(user => user._id === id) || null;
  }
};

// 습관 관련 함수
export const habitService = {
  // 모든 습관 가져오기
  async findHabitsByUserId(userId: string) {
    return habits.filter(habit => habit.userId === userId);
  },

  // 특정 습관 가져오기
  async findHabitById(id: string, userId: string) {
    return habits.find(habit => habit._id === id && habit.userId === userId) || null;
  },

  // 습관 생성
  async createHabit(habitData: any) {
    const habitId = `habit_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newHabit = {
      _id: habitId,
      ...habitData,
      createdAt: new Date(),
      completedDates: []
    };
    habits.push(newHabit);
    return newHabit;
  },

  // 습관 업데이트
  async updateHabit(id: string, userId: string, updateData: any) {
    const index = habits.findIndex(habit => habit._id === id && habit.userId === userId);
    if (index === -1) return null;
    
    habits[index] = { ...habits[index], ...updateData };
    return habits[index];
  },

  // 습관 삭제
  async deleteHabit(id: string, userId: string) {
    const index = habits.findIndex(habit => habit._id === id && habit.userId === userId);
    if (index === -1) return null;
    
    const deletedHabit = habits[index];
    habits.splice(index, 1);
    return deletedHabit;
  },

  // 모든 데이터 초기화 (테스트용)
  async resetAll() {
    habits = [];
    users = [];
  }
};
