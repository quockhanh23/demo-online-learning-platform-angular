import {Pipe, PipeTransform} from '@angular/core';

// Nhãn tiếng Việt và màu (class của .status-badge) cho các mã trạng thái backend trả về
const STATUS: { [key: string]: { label: string, cls: string } } = {
  ACTIVE: {label: 'Hoạt động', cls: 'success'},
  INACTIVE: {label: 'Đã khóa', cls: 'warning'},
  BANNED: {label: 'Bị cấm', cls: 'danger'},
  BANED: {label: 'Bị cấm', cls: 'danger'},
  COMPLETE: {label: 'Hoàn thành', cls: 'info'},
  FINISHED: {label: 'Hoàn thành', cls: 'info'},
  STUDYING: {label: 'Đang học', cls: 'success'},
  PROCESS: {label: 'Chưa nộp', cls: 'warning'},
};

@Pipe({name: 'statusLabel'})
export class StatusLabelPipe implements PipeTransform {
  transform(status: any): string {
    return STATUS[status]?.label ?? (status || '—');
  }
}

@Pipe({name: 'statusClass'})
export class StatusClassPipe implements PipeTransform {
  transform(status: any): string {
    return STATUS[status]?.cls ?? '';
  }
}
