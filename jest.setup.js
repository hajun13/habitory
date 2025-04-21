// DOM 환경 테스트를 위한 jest-dom 확장 추가
import '@testing-library/jest-dom';

// 전역 localStorage 모의 구현
const localStorageMock = (function() {
  let store = {};
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn(key => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// 전역 fetch 모의 구현
global.fetch = jest.fn();

// Cookies 모의 구현
Object.defineProperty(document, 'cookie', {
  writable: true,
  value: '',
});

// 환경 변수 설정
process.env.MONGODB_URI = 'false';
process.env.JWT_SECRET = 'test_secret_key';

// 콘솔 로그 억제 (선택 사항)
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
  console.warn.mockRestore();
});

// 각 테스트 간 상태 재설정
afterEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  document.cookie = '';
});
