import {Component, OnInit} from '@angular/core';
import {PageUser} from "../../model/page-user";
import {UserDTO} from "../../model/user-dto";
import {AdminService} from "../../service/admin.service";
import {TuitionService} from "../../service/tuition.service";
import {PageTuition} from "../../model/page-tuition";

declare var bootstrap: any;

@Component({
  selector: 'app-send-bill',
  templateUrl: './send-bill.component.html',
  styleUrls: ['./send-bill.component.css']
})
export class SendBillComponent implements OnInit {

  currentPage?: number = 0;
  currentPageAddOne?: number = 1;

  currentTuitionPage?: number = 0;
  currentTuitionPageAddOne?: number = 1;

  size?: number = 0;
  pageUser?: PageUser
  userDTOs?: UserDTO[]
  idUserLogin?: any
  selectedUserIds: number[] = [];
  pageTuition?: PageTuition
  colTuitionPage1 = 2
  colTuitionPage2 = 10
  invoiceCode = ""
  messageError?: string
  sending = false

  constructor(private adminService: AdminService,
              private tuitionService: TuitionService) {
    this.idUserLogin = localStorage.getItem("idUser")
    this.getAllUserByRole("STUDENT");
  }

  ngOnInit(): void {
  }

  onCheckboxChange(userId: string | number | undefined, event: any): void {
    if (userId === undefined) return;

    const idNum = Number(userId);

    if (event.target.checked) {
      // nếu chưa có thì thêm vào
      if (!this.selectedUserIds.includes(idNum)) {
        this.selectedUserIds.push(idNum);
      }
    } else {
      // bỏ ra khỏi danh sách nếu bỏ tick
      this.selectedUserIds = this.selectedUserIds.filter(id => id !== idNum);
    }
  }

  // Bấm "Tìm": lọc học sinh theo từ khóa, bắt đầu lại từ trang đầu
  changeToGetAllUser() {
    this.currentPage = 0
    this.currentPageAddOne = 1
    this.getAllUserByRole("STUDENT");
  }

  getAllUserByRole(role: any) {
    const searchElement = document.getElementById("search") as HTMLInputElement | null;
    const search = searchElement?.value || '';
    this.adminService.getAllUserByRole(this.currentPage, 10, role, this.idUserLogin, search).subscribe(rs => {
      this.pageUser = rs;
      this.userDTOs = this.pageUser?.content;
      this.size = this.pageUser?.content?.length
    })
  }

  previousPage() {
    if (this.currentPage != null && this.currentPage > 0) {
      this.currentPage--;
      this.currentPageAddOne = this.currentPage + 1
      this.getAllUserByRole("STUDENT");
    }
  }

  nextPage() {
    const totalPages = this.pageUser?.page?.totalPages ?? 0
    if (this.currentPage != null && this.currentPage + 1 < totalPages) {
      this.currentPage++;
      this.currentPageAddOne = this.currentPage + 1
      this.getAllUserByRole("STUDENT");
    }
  }

  backDefault() {
    this.colTuitionPage1 = 2
    this.colTuitionPage2 = 10
  }

  getOldTuition(tuition: any) {
    (document.getElementById("title") as HTMLInputElement).value = tuition.title;
    (document.getElementById("description") as HTMLSelectElement).value = tuition.description;
    (document.getElementById("money") as HTMLSelectElement).value = tuition.money;
    this.invoiceCode = tuition.invoiceCode
  }

  createTuition() {
    this.messageError = undefined
    let title = (document.getElementById("title") as HTMLInputElement).value.trim()
    let description = (document.getElementById("description") as HTMLTextAreaElement).value
    let money = (document.getElementById("money") as HTMLInputElement).value.trim()
    // Kiểm tra trước khi gửi thay vì im lặng bỏ qua
    if (this.selectedUserIds.length === 0) {
      this.messageError = "Hãy chọn ít nhất một người nhận ở bảng bên dưới"
      return;
    }
    if (!title) {
      this.messageError = "Hãy nhập tên hóa đơn"
      return;
    }
    if (!money || isNaN(Number(money)) || Number(money) <= 0) {
      this.messageError = "Số tiền phải là số lớn hơn 0"
      return;
    }
    this.colTuitionPage1 = 2
    this.colTuitionPage2 = 10
    this.sending = true
    let tuition = {
      title: title,
      description: description,
      money: money,
      invoiceCode: this.invoiceCode
    }
    this.tuitionService.createTuition(this.selectedUserIds, tuition).subscribe(() => {
      this.sending = false
      this.invoiceCode = ""
      const modalEl = document.getElementById('exampleModal');
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
      setTimeout(() => {
        (document.getElementById("title") as HTMLInputElement).value = '';
        (document.getElementById("description") as HTMLTextAreaElement).value = '';
        (document.getElementById("money") as HTMLInputElement).value = '';
        this.selectedUserIds = [];
        modal.hide();
      }, 1000);
    }, error => {
      this.sending = false
      this.messageError = error?.error?.message || "Gửi hóa đơn thất bại"
    })
  }

  // Mở danh sách hóa đơn đã gửi (luôn từ trang đầu)
  getAllTuitionPage() {
    this.currentTuitionPage = 0
    this.currentTuitionPageAddOne = 1
    this.loadTuitionPage()
  }

  private loadTuitionPage() {
    this.tuitionService.getAllTuitionPage(this.currentTuitionPage, 6, "", this.idUserLogin).subscribe(rs => {
      this.colTuitionPage1 = 7
      this.colTuitionPage2 = 5
      this.pageTuition = rs
    })
  }

  previousTuitionPage() {
    if (this.currentTuitionPage != null && this.currentTuitionPage > 0) {
      this.currentTuitionPage--;
      this.currentTuitionPageAddOne = this.currentTuitionPage + 1
      this.loadTuitionPage()
    }
  }

  nextTuitionPage() {
    const totalPages = this.pageTuition?.page?.totalPages ?? 0
    if (this.currentTuitionPage != null && this.currentTuitionPage + 1 < totalPages) {
      this.currentTuitionPage++;
      this.currentTuitionPageAddOne = this.currentTuitionPage + 1
      this.loadTuitionPage()
    }
  }
}
