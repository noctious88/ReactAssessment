import { createColumnHelper,filterFns } from '@tanstack/react-table'
import type { UserRecord } from '../../features/users/types'

const columnHelper = createColumnHelper<UserRecord>()

export const userColumns = [
 columnHelper.accessor('id', {
    id: 'id',
    header: 'ID',
    cell: (info) => info.getValue(),
    enableSorting: false,
  }),
  columnHelper.accessor('name', {
    id: 'name',
    header: 'Name',
    cell: (info) => info.getValue(),
    enableSorting: true,
  }),
  columnHelper.accessor('email', {
    id: 'email',
    header: 'Email',
    cell: (info) => info.getValue(),
    enableSorting: true,
  }),
  columnHelper.accessor('role', {
    id: 'role',
    header: 'Role',
    cell: (info) => info.getValue(),
    filterFn: filterFns.equalsString,
    enableColumnFilter: true,
    enableSorting: false,
  }),
  columnHelper.accessor('status', {
    id: 'status',
    header: 'Status',
    cell: (info) => info.getValue(),
    filterFn: filterFns.equalsString,
    enableColumnFilter: true,
    enableSorting: false,
  }),
] 


