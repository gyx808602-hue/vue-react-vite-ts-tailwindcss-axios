import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

import { getUserList } from './api'

import type { User } from './types'

export interface UserState {
  list: User[]
  loading: boolean
  total: number
  name: string
}

const initialState: UserState = {
  list: [],
  loading: false,
  total: 0,
  name: '张三',
}

// 异步 Action：获取用户列表 类似vue的actions
export const fetchUserList = createAsyncThunk('user/fetchList', async (params?: object): Promise<User[]> => {
  const data = await getUserList(params)
  return data as unknown as User[]
})

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setName(state, action) {
      state.name = action.payload
    },
  },
  // extraReducers：处理异步 action 的状态（pending, fulfilled, rejected）
  extraReducers: builder => {
    builder
      .addCase(fetchUserList.pending, state => {
        state.loading = true
      })
      .addCase(fetchUserList.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchUserList.rejected, state => {
        state.loading = false
      })
  },
})

// 导出 Redux Toolkit 的 actions
export const { setName } = userSlice.actions

export default userSlice.reducer
