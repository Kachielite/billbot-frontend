import { QueryClient } from 'react-query';
import { QUERY_KEYS } from '@/core/common/constants/query-keys';

const MONEY_QUERIES = [
  QUERY_KEYS.USER_BALANCES,
  QUERY_KEYS.GROUPS,
  QUERY_KEYS.GROUP_DETAIL,
  QUERY_KEYS.GROUP_BALANCES,
  QUERY_KEYS.GROUP_POOLS,
  QUERY_KEYS.GROUP_EXPENSES,
  QUERY_KEYS.POOL_BALANCES,
  QUERY_KEYS.POOL_EXPENSES,
  QUERY_KEYS.POOL_SETTLEMENTS,
  QUERY_KEYS.SETTLEMENT_DETAIL,
  QUERY_KEYS.UPCOMING_EXPENSES,
  QUERY_KEYS.USER_ACTIVITIES,
];

/** Refreshes every screen that shows a balance, so they never disagree after a change. */
export const refreshMoney = (queryClient: QueryClient) =>
  Promise.all(MONEY_QUERIES.map((key) => queryClient.invalidateQueries([key])));
