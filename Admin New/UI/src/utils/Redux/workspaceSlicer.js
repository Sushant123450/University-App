import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentWorkspaceId: null,
};

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {

    setCurrentWorkspaceId: (state, action) => {
      state.currentWorkspaceId = action.payload;
    },
  },
});

export const { setCurrentWorkspaceId } = workspaceSlice.actions;
export default workspaceSlice.reducer;



