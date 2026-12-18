import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../../const';
import { UserInfo } from '../../types/types';

interface UserState {
  authorizationStatus: string;
  user: UserInfo | undefined;
}

const initialState: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  user: undefined
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    changeAuthStatus: (state, action: PayloadAction<string>) => {
      state.authorizationStatus = action.payload;

    },
    setUserData: (state, action: PayloadAction<UserInfo | undefined>) => {
      state.user = action.payload;

    }
  }
});

export const { changeAuthStatus, setUserData } = userSlice.actions;

export default userSlice.reducer;
