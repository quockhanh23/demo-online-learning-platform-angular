import {Component, OnInit} from '@angular/core';
import {apiErrorMessage} from "../../app.component";
import {UserService} from "../../service/user.service";

import {FormBuilder, FormControl, FormGroup} from "@angular/forms";
import {ActivatedRoute, Router} from "@angular/router";
import {UserDTO} from "../../model/user-dto";

declare var bootstrap: any;

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  title = "Đăng nhập"
  messageError?: string;
  message = "Đăng nhập thành công"
  loading = false;
  userDTO?: UserDTO;

  userForm: FormGroup = this.formBuilder.group({
    username: new FormControl(''),
    password: new FormControl(''),
  });

  constructor(private userService: UserService,
              private formBuilder: FormBuilder,
              private router: Router,
              private activatedRoute: ActivatedRoute) {
  }

  ngOnInit(): void {
  }

  login() {
    // Đang gửi hoặc đang chờ chuyển trang thì bỏ qua lần bấm / Enter tiếp theo
    if (this.loading) return;
    this.messageError = undefined;
    this.loading = true;

    const loginRequest = {
      username: this.userForm.value.username,
      password: this.userForm.value.password
    };

    this.userService.login(loginRequest).subscribe(rs => {
      this.userDTO = rs;

      localStorage.setItem('username', this.userDTO.username as string);
      localStorage.setItem('idUser', this.userDTO.id as string);
      localStorage.setItem('roles', JSON.stringify(this.userDTO.roles));

      // 👉 SHOW MODAL
      const modalEl = document.getElementById('exampleModal');
      const modal = new bootstrap.Modal(modalEl);
      modal.show();

      // Sau 1s thì navigate
      setTimeout(() => {
        modal.hide();
        const returnUrl = this.activatedRoute.snapshot.queryParamMap.get('returnUrl')
        if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
          this.router.navigateByUrl(returnUrl);
        } else {
          this.router.navigate(['/']);
        }
      }, 1000);
      // Giữ nút "Đăng nhập" bị khóa trong lúc chờ chuyển trang để không gửi đăng nhập lần 2
    }, error => {
      this.messageError = apiErrorMessage(error, "Đăng nhập thất bại")
      this.loading = false;
    });
  }
}
