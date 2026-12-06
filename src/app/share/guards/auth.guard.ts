import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree} from '@angular/router';

/**
 * Chặn các trang cần đăng nhập (bài học, làm bài, trang cá nhân, quản lý...).
 * Chưa đăng nhập thì chuyển sang trang đăng nhập, kèm returnUrl để đăng nhập xong quay lại đúng trang.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private router: Router) {
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    const idUser = localStorage.getItem("idUser")
    if (idUser != null && idUser != '') return true
    return this.router.createUrlTree(['/login'], {queryParams: {returnUrl: state.url}})
  }
}
