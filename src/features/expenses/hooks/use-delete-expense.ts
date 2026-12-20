import { useMutation, useQueryClient } from 'react-query';
import { Toast } from 'toastify-react-native';
import { refreshMoney } from '@/core/common/utils/refresh-money';
import { AppError } from '@/core/common/error';
import { ExpensesService } from '../expenses.service';

const useDeleteExpense = (poolId: string) => {
  const queryClient = useQueryClient();

  const { isLoading: isDeleting, mutateAsync: deleteExpense } = useMutation(
    'delete-expense',
    async (expenseId: string) => ExpensesService.deleteExpense(poolId, expenseId),
    {
      onSuccess: () => {
        refreshMoney(queryClient);
        Toast.success('Expense deleted');
      },
      onError: (error: AppError) => {
        Toast.error(error.message ?? 'An error occurred');
      },
    },
  );

  return { deleteExpense, isDeleting };
};

export default useDeleteExpense;
