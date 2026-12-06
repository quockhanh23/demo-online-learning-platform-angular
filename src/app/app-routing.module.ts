import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {AuthGuard} from "./share/guards/auth.guard";
import {TopicTestCreateComponent} from "./topic-test/topic-test-create/topic-test-create.component";
import {TestCreateComponent} from "./test/test-create/test-create.component";
import {LessonDetailComponent} from "./lesson/lesson-detail/lesson-detail.component";
import {CourseDetailComponent} from "./course/course-detail/course-detail.component";
import {CourseListComponent} from "./course/course-list/course-list.component";
import {TopicTestComponent} from "./topic-test/topic-test/topic-test.component";
import {CourseCreateComponent} from "./course/course-create/course-create.component";
import {LessonCreateComponent} from "./lesson/lesson-create/lesson-create.component";
import {LoginComponent} from "./user/login/login.component";
import {RegisterComponent} from "./admin/register/register.component";
import {UserDetailComponent} from "./user/user-detail/user-detail.component";
import {AdminPageComponent} from "./admin/admin-page/admin-page.component";
import {SummaryComponent} from "./user/summary/summary.component";
import {TuitionComponent} from "./user/tuition/tuition.component";
import {SendBillComponent} from "./admin/send-bill/send-bill.component";
import {LessonPlanComponent} from "./user/lesson-plan/lesson-plan.component";
import {LessonUpdateComponent} from "./lesson/lesson-update/lesson-update.component";
import {CourseUpdateComponent} from "./course/course-update/course-update.component";
import {DepartmentCreateComponent} from "./admin/department-create/department-create.component";
import {DepartmentPageComponent} from "./admin/department-page/department-page.component";
import {NotificationPageComponent} from "./notification/notification-page/notification-page.component";
import {ProfileComponent} from "./user/profile/profile.component";

const routes: Routes = [
  {
    path: '', component: CourseListComponent,
  },
  {
    path: 'login', component: LoginComponent,
  },
  {
    path: 'adminPage', component: AdminPageComponent, canActivate: [AuthGuard],
  },
  {
    path: 'register', component: RegisterComponent, canActivate: [AuthGuard],
  },
  {
    path: 'detailUser/:id', component: UserDetailComponent, canActivate: [AuthGuard],
  },
  {
    path: 'detailCourse/:id', component: CourseDetailComponent,
  },
  {
    path: 'updateCourse/:id', component: CourseUpdateComponent, canActivate: [AuthGuard],
  },
  {
    path: 'createCourse', component: CourseCreateComponent, canActivate: [AuthGuard],
  },
  {
    path: 'createLesson/:id', component: LessonCreateComponent, canActivate: [AuthGuard],
  },
  {
    path: 'updateLesson/:id', component: LessonUpdateComponent, canActivate: [AuthGuard],
  },
  {
    path: 'detailLesson/:id', component: LessonDetailComponent, canActivate: [AuthGuard],
  },
  {
    path: 'testCreate/:idLesson', component: TestCreateComponent, canActivate: [AuthGuard],
  },
  {
    path: 'topicTestCreate/:idLesson', component: TopicTestCreateComponent, canActivate: [AuthGuard],
  },
  {
    path: 'topicTestDetail/:id', component: TopicTestComponent, canActivate: [AuthGuard],
  },
  {
    path: 'summary', component: SummaryComponent, canActivate: [AuthGuard],
  },
  {
    path: 'tuition', component: TuitionComponent, canActivate: [AuthGuard],
  },
  {
    path: 'bill', component: SendBillComponent, canActivate: [AuthGuard],
  },
  {
    path: 'lessonPlan', component: LessonPlanComponent, canActivate: [AuthGuard],
  },
  {
    path: 'departmentCreate', component: DepartmentCreateComponent, canActivate: [AuthGuard],
  },
  {
    path: 'departmentPage', component: DepartmentPageComponent, canActivate: [AuthGuard],
  },
  {
    path: 'notificationPage', component: NotificationPageComponent, canActivate: [AuthGuard],
  },
  {
    path: 'profileUser/:id', component: ProfileComponent, canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
