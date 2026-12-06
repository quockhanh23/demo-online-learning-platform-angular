import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {TestService} from "../../service/test.service";
import {TopicTestService} from "../../service/topic-test.service";
import {UserService} from "../../service/user.service";
import {TopicTestDTO} from "../../model/topic-test-d-t-o";
import {Test} from "../../model/test";
import {FormArray, FormBuilder, FormGroup, Validators} from "@angular/forms";
import {MultipleChoiceAnswer} from "../../model/multiple-choice-answer";
import {EssayAnswer} from "../../model/essay-answer";
import {EssayQuestion} from "../../model/essay-question";
import {MultipleChoiceQuestion} from "../../model/multiple-choice-question";
import {ActivatedRoute, Router} from "@angular/router";
import {concat, Observable} from "rxjs";
import {last, tap} from "rxjs/operators";
import {UserDTO} from "../../model/user-dto";

declare var bootstrap: any;

@Component({
  selector: 'app-test-create',
  templateUrl: './test-create.component.html',
  styleUrls: ['./test-create.component.css']
})
export class TestCreateComponent implements OnInit, OnDestroy {

  message: string | undefined
  topicTestDTO?: TopicTestDTO
  test?: Test
  idTest?: any
  idUser?: any
  idLesson?: any
  multipleChoiceAnswers: MultipleChoiceAnswer[] | undefined
  essayAnswers: EssayAnswer[] | undefined
  multipleChoiceQuestionList: MultipleChoiceQuestion[] | undefined
  essayQuestionList: EssayQuestion[] | undefined
  user?: UserDTO
  myForm: FormGroup;
  display: any;
  // Thời gian làm bài mặc định (phút), dùng khi bài làm chưa có thời gian lưu
  readonly DEFAULT_MINUTES = 30;
  timerId?: ReturnType<typeof setInterval>;
  remainingSeconds = 0;
  submitted = false;
  // Đang gửi bài và lỗi khi nộp (tách khỏi `message` là lỗi lúc tải đề)
  submitting = false;
  submitError?: string;
  // Phần đã nộp thành công: nộp lại sau khi lỗi chỉ gửi phần còn thiếu (backend từ chối nộp trùng)
  multipleChoiceSaved = false;
  essaySaved = false;

  constructor(private testService: TestService,
              private topicTestService: TopicTestService,
              private activatedRoute: ActivatedRoute,
              private userService: UserService,
              private router: Router,
              private formBuilder: FormBuilder,) {
    this.myForm = this.formBuilder.group({
      items: this.formBuilder.array([]),
      essayQuestions: this.formBuilder.array([])
    });
    this.idUser = localStorage.getItem("idUser")
  }

  @HostListener('window:beforeunload', ['$event'])
  unloadHandler(event: Event) {
    // Chỉ cảnh báo và lưu thời gian khi đang làm dở (chưa nộp)
    if (this.submitted || this.idTest == null) return
    event.preventDefault();
    this.updateTime();
    // @ts-ignore
    return (event.returnValue = 'Bạn có chắc chắn muốn rời khỏi trang này?');
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idLesson = rs.get('idLesson')
    })
    this.getDetailTopicTest()
  }

  // Lưu số phút còn lại (làm tròn lên) để mở lại trang thì làm tiếp với thời gian còn lại
  updateTime() {
    if (this.submitted || this.idTest == null || this.remainingSeconds <= 0) return
    const minutes = Math.ceil(this.remainingSeconds / 60)
    this.testService.updateTime(this.idTest, minutes).subscribe(() => {
    })
  }

  ngOnDestroy(): void {
    // Rời trang bằng link trong app cũng phải lưu thời gian còn lại, nếu không mở lại sẽ được tính lại từ đầu
    this.updateTime()
    this.stopTimer()
  }

  private stopTimer() {
    if (this.timerId != null) {
      clearInterval(this.timerId)
      this.timerId = undefined
    }
  }

  getDetailTopicTest() {
    if (this.idLesson == null) return
    this.topicTestService.getPublishedTopicTestByLesson(this.idLesson).subscribe(rsTopicTest => {
      if (rsTopicTest == null) {
        this.message = "Bài học này chưa có đề kiểm tra"
        return
      }
      this.topicTestDTO = rsTopicTest
      this.userService.getDetailUser(this.idUser).subscribe(rsUser => {
        this.user = rsUser;
        let test = {
          idLesson: this.idLesson,
          idStudent: this.idUser,
          studentName: this.user?.fullName,
          idTopicTest: this.topicTestDTO?.id
        }
        this.testService.createTest(test).subscribe(rsTest => {
          this.idTest = rsTest?.id
          // Bài làm mở lại (chưa nộp) sẽ tiếp tục với số phút còn lại đã lưu
          const savedMinutes = Number(rsTest?.time)
          this.timer(savedMinutes > 0 ? savedMinutes : this.DEFAULT_MINUTES)
          if (this.topicTestDTO != null) {
            this.multipleChoiceQuestionList = this.topicTestDTO.multipleChoiceQuestionList
            this.essayQuestionList = this.topicTestDTO.essayQuestionList
            if (this.multipleChoiceQuestionList != null) {
              for (let i = 0; i < this.multipleChoiceQuestionList?.length; i++) {
                this.addItemMultipleChoiceQuestions(this.multipleChoiceQuestionList[i], rsTest);
              }
            }
            if (this.essayQuestionList != null) {
              for (let i = 0; i < this.essayQuestionList?.length; i++) {
                this.addItemEssayQuestion(this.essayQuestionList[i], rsTest);
              }
            }
          }
        }, error => {
          this.message = error.error?.message || "Không tạo được bài làm"
        })
      }, error => {
        this.message = error.error?.message || "Không tải được thông tin người dùng"
      })
    }, error => {
      // Ví dụ bài học chưa có đề đã phát hành: báo lỗi thay vì hiện form trống
      this.message = error.error?.message || "Bài học này chưa có đề kiểm tra"
    })
  }

  addItemMultipleChoiceQuestions(multipleChoiceQuestion: MultipleChoiceQuestion, test: Test) {
    const itemGroup = this.formBuilder.group({
      questionNumber: [multipleChoiceQuestion?.questionNumber, Validators.required],
      content: [multipleChoiceQuestion?.content, Validators.required],
      answer1: [multipleChoiceQuestion?.answer1, Validators.required],
      answer2: [multipleChoiceQuestion?.answer2, Validators.required],
      answer3: [multipleChoiceQuestion?.answer3, Validators.required],
      answer4: [multipleChoiceQuestion?.answer4, Validators.required],
      idLesson: this.idLesson,
      idStudent: this.idUser,
      idTest: test?.id,
      idTopicTest: this.topicTestDTO?.id,
      idMultipleChoiceQuestion: multipleChoiceQuestion?.id,
      answer: []
    });
    this.items.push(itemGroup);
  }

  addItemEssayQuestion(essayQuestion: EssayQuestion, test: Test) {
    const itemGroup = this.formBuilder.group({
      questionNumber: [essayQuestion?.questionNumber, Validators.required],
      content: [essayQuestion?.content, Validators.required],
      idLesson: this.idLesson,
      idStudent: this.idUser,
      idTest: test?.id,
      idTopicTest: this.topicTestDTO?.id,
      idEssayQuestion: essayQuestion?.id,
      answerEssay: []
    });
    this.essayQuestions.push(itemGroup);
  }

  get items(): FormArray {
    // @ts-ignore
    return this.myForm.get('items') as FormArray;
  }

  get essayQuestions(): FormArray {
    // @ts-ignore
    return this.myForm.get('essayQuestions') as FormArray;
  }

  onSubmit() {
    // Chỉ nộp 1 lần (nút "Nộp bài" và hết giờ đều gọi vào đây)
    if (this.submitted || this.submitting || this.idTest == null) return
    this.submitting = true
    this.submitError = undefined
    this.stopTimer()
    this.multipleChoiceAnswers = this.myForm.value.items
    this.essayAnswers = this.myForm.value.essayQuestions
    // Đề không có câu trắc nghiệm / tự luận thì không gửi phần đó (backend từ chối danh sách rỗng).
    // Gửi tuần tự, đánh dấu từng phần đã lưu để lần nộp lại chỉ gửi phần còn thiếu.
    const requests: Observable<any>[] = []
    if (this.multipleChoiceAnswers?.length && !this.multipleChoiceSaved) {
      requests.push(this.testService.createMultipleChoiceAnswer(this.multipleChoiceAnswers)
        .pipe(tap(() => this.multipleChoiceSaved = true)))
    }
    if (this.essayAnswers?.length && !this.essaySaved) {
      requests.push(this.testService.createEssayAnswer(this.essayAnswers)
        .pipe(tap(() => this.essaySaved = true)))
    }
    if (requests.length == 0) {
      this.submitted = true
      this.submitting = false
      this.changeToDetailLessonPage()
      return
    }
    // Chỉ báo "Nộp bài thành công" và quay về khi backend đã lưu xong
    concat(...requests).pipe(last()).subscribe(() => {
      this.submitted = true
      this.submitting = false
      this.changeToDetailLessonPage()
    }, error => {
      this.submitting = false
      this.submitError = error.error?.message || "Nộp bài thất bại, vui lòng thử lại"
    })
  }

  changeToDetailLessonPage() {

    const modalEl = document.getElementById('exampleModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();

    setTimeout(() => {
      modal.hide();
    }, 1500);

    setTimeout(() => {
      this.router.navigate(['/detailLesson', this.idLesson]).then()
    }, 2000);
  }

  timer(minute: number) {
    this.stopTimer()
    this.remainingSeconds = minute * 60;
    this.display = this.formatTime(this.remainingSeconds);

    this.timerId = setInterval(() => {
      this.remainingSeconds--;
      this.display = this.formatTime(this.remainingSeconds);
      if (this.remainingSeconds <= 0) {
        // Hết giờ: tự nộp bài (nộp xong sẽ tự quay về trang bài học)
        this.onSubmit()
      }
    }, 1000);
  }

  private formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }
}
