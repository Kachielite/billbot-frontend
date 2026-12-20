import usePoolDetail from '@/features/pools/hooks/use-pool-detail';
import useGroupDetail from '@/features/groups/hooks/use-group-detail';

/** The people in a tab, which can be fewer than everyone in its group. */
const useTabPeople = (poolId: string) => {
  const { pool, isLoading: isLoadingPool } = usePoolDetail(poolId);
  const { group, isLoading: isLoadingGroup } = useGroupDetail(pool?.groupId ?? '');
  const inTab = new Set(pool?.members.map((m) => m.userId));
  const people = group?.members?.filter((m) => inTab.has(m.userId)) ?? [];
  return { people, isLoading: isLoadingPool || isLoadingGroup };
};

export default useTabPeople;
