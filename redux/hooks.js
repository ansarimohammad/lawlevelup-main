import { useDispatch, useSelector } from 'react-redux';

// Create proper typed hooks instead of exporting function references
export const useAppDispatch = () => useDispatch();
export const useAppSelector = (selector) => useSelector(selector); 