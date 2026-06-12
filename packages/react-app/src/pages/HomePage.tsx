import { useDispatch, useSelector } from 'react-redux'
import React, { useReducer } from 'react'

import { fetchUserList, setName } from '@/features/user/slice'
import { User } from '@/features/user/types'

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

const userReducer = (state: UserState = initialState, action: any) => {
  switch (action.type) {
    case 'user/fetchList':
      return { ...state, loading: true }
    case 'user/fetchListSuccess':
      return { ...state, loading: false, list: action.payload }
    case 'user/fetchListError':
      return { ...state, loading: false }
    case 'user/setName':
      return { ...state, name: action.payload }
    default:
      return state
  }
}
const Child = React.memo((props: any) => {
  console.log('子组件重新渲染')
  return <div>{props.name}</div>
})

export default function HomePage() {
  // const dispatch = useDispatch()
  // const { list, loading, total, name } = useSelector((state: any) => state.user)
  const [state, dispatch] = useReducer(userReducer, initialState)
  // console.log(list, loading, total)

  const setName = () => {
    dispatch({ type: 'user/setName', payload: '张小明' })
  }
  const getUserList = () => {
    dispatch(fetchUserList() as any)
  }
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold text-[--color-primary]">React App 启动成功 🎉</h1>
      <p className="text-[--color-text-secondary]">开始开发你的第一个功能模块</p>
      <button onClick={getUserList}>
        获取用户列表
        {state.loading ? '加载中...' : state.total}
      </button>
      <button onClick={setName}>{state.name}</button>
      <Child name={state.name} />
    </div>
  )
}
