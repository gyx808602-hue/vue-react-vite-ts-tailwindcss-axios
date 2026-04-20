import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

import { getUserList } from './api'

import type { User } from './types'

export interface UserState {
  list: User[]
  loading: boolean
  total: number
}

const initialState: UserState = {
  list: [],
  loading: false,
  total: 0,
}

/** 异步 Action：获取用户列表 */
export const fetchUserList = createAsyncThunk('user/fetchList', async (params?: object) => {
  const data = await getUserList(params)
  return data as unknown as User[]
})

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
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

export default userSlice.reducer
