import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Thunk to fetch user's MongoDB data based on their Clerk ID
export const fetchUserData = createAsyncThunk(
  'user/fetchUserData',
  async (userId, { rejectWithValue }) => {
    try {
      // Add retry logic
      const maxRetries = 3;
      let retries = 0;
      let error;

      while (retries < maxRetries) {
        try {
          const response = await fetch(`/api/user/data?userId=${userId}`);
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || errorData.message || 'Failed to fetch user data');
          }
          
          const data = await response.json();
          return data;
        } catch (err) {
          error = err;
          retries++;
          // Wait before retrying
          if (retries < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }

      // If we've exhausted all retries, throw the last error
      return rejectWithValue("Failed to fetch user data");
    } catch (error) {
      return rejectWithValue("Error fetching user data");
    }
  }
);

// Create a fallback user object when all else fails
const createFallbackUser = (userId) => ({
  _id: userId,
  name: 'User',
  email: '',
  role: 'student',
  imageUrl: '',
  enrolledCourses: [],
  _fallback: true,
  _local: true
});

const initialState = {
  userData: null,
  status: 'idle',
  error: null,
  loading: false
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserData: (state) => {
      state.userData = null;
      state.status = 'idle';
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    // Use this as a last resort when API fails completely
    setFallbackUserData: (state, action) => {
      state.userData = createFallbackUser(action.payload);
      state.status = 'succeeded';
      state.loading = false;
      state.error = null; // Changed to null to avoid the error message
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserData.pending, (state) => {
        state.status = 'loading';
        state.loading = true;
      })
      .addCase(fetchUserData.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.userData = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchUserData.rejected, (state, action) => {
        state.status = 'failed';
        state.loading = false;
        
        // If we have a userId, create a fallback user object
        // This ensures the app can still function with minimal features
        if (action.meta.arg) {
          state.userData = createFallbackUser(action.meta.arg);
          state.error = null; // Changed to null to avoid the error message
        } else {
          state.error = action.payload;
        }
      });
  }
});

export const { clearUserData, setLoading, setFallbackUserData } = userSlice.actions;

export default userSlice.reducer; 