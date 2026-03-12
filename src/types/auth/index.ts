import { User } from '../user';

export type RegisterResponse = {
  code: number;
  message: string;
  success: boolean;
  data: Pick<User, 'id' | 'name' | 'email' | 'role' | 'status'>;
};
export type LoginResponse = {
  code: number;
  message: string;
  success: boolean;
  data: {
    accessToken: string;
  };
};
