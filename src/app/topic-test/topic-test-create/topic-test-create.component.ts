import {Component, OnDestroy, OnInit} from '@angular/core';
import {TopicTestService} from "../../service/topic-test.service";
import {TopicTestDTO} from "../../model/topic-test-d-t-o";
import {FormArray, FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {EssayQuestion} from "../../model/essay-question";
import {MultipleChoiceQuestion} from "../../model/multiple-choice-question";
import {ActivatedRoute, Router} from "@angular/router";

declare var bootstrap: any;


@Component({
  selector: 'app-topic-test-create',
  templateUrl: './topic-test-create.component.html',
  styleUrls: ['./topic-test-create.component.css']
})
export class TopicTestCreateComponent implements OnInit, OnDestroy {

  idTeacher?: any
  idLesson?: any
  idTopicTest?: any
  topicTestCreate?: TopicTestDTO
  topicTest?: TopicTestDTO
  topicTestUpdate?: TopicTestDTO
  myForm: FormGroup;
  essayQuestions?: EssayQuestion[]
  multipleChoiceQuestions?: MultipleChoiceQuestion[]
  submit = false;
  saving = false;
  // Phần đã lưu thành công: bấm lưu lại sau khi lỗi sẽ không tạo trùng câu hỏi
  multipleChoiceSaved = false;
  essaySaved = false;
  messageError?: string
  urlPage?: any

  topicForm: FormGroup = this.fb.group({
    testName: new FormControl('', Validators.required),
    type: new FormControl('', Validators.required),
    startDate: new FormControl(''),
  });

  constructor(private topicTestService: TopicTestService,
              private activatedRoute: ActivatedRoute,
              private router: Router,
              private fb: FormBuilder) {
    this.urlPage = localStorage.getItem("beforeUrl")
    this.idTeacher = localStorage.getItem("idUser")
    this.myForm = this.fb.group({
      items: this.fb.array([]),
      items2: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idLesson = rs.get('idLesson')
    })
    if (this.idLesson == null) return
    this.topicTestService.getDetailTopicTestByLesson(this.idLesson).subscribe(rs => {
      this.topicTest = rs
      if (this.topicTest?.status != 'COMPLETE') {
        this.topicTestCreate = rs
        this.idTopicTest = this.topicTestCreate?.id
        this.addItem(this.idTopicTest);
        this.addItem2(this.idTopicTest);
      }
    })
  }

  get items(): FormArray {
    return this.myForm.get('items') as FormArray;
  }

  get items2(): FormArray {
    return this.myForm.get('items2') as FormArray;
  }

  addItem(idTopicTest: string) {
    const itemGroup = this.fb.group({
      questionNumber: this.items.length + 1,
      content: ['', Validators.required],
      answer1: ['', Validators.required],
      answer2: ['', Validators.required],
      answer3: ['', Validators.required],
      answer4: ['', Validators.required],
      correctAnswer: ['', Validators.required],
      idLesson: this.idLesson,
      idTopicTest: idTopicTest
    });
    this.items.push(itemGroup);
  }

  removeItem(index: number) {
    if (index < 0 || index >= this.items.length) return;

    this.items.removeAt(index);

    // 🔁 Cập nhật lại questionNumber sau khi xóa
    this.items.controls.forEach((ctrl, i) => {
      ctrl.get('questionNumber')?.setValue(i + 1);
    });
  }

  removeItem2(index: number) {
    if (index < 0 || index >= this.items2.length) return;

    this.items2.removeAt(index);

    // 🔁 Cập nhật lại questionNumber sau khi xóa
    this.items2.controls.forEach((ctrl, i) => {
      ctrl.get('questionNumber')?.setValue(i + 1);
    });
  }

  addItem2(idTopicTest: string) {
    const itemGroup = this.fb.group({
      questionNumber: this.items2.length + 1,
      content: ['', Validators.required],
      idLesson: this.idLesson,
      idTopicTest: idTopicTest
    });
    this.items2.push(itemGroup);
  }

  // Lưu tuần tự: trắc nghiệm -> tự luận -> phát hành (COMPLETE).
  // Bước nào lỗi thì dừng, báo lỗi và không phát hành đề thiếu câu hỏi.
  onSubmit() {
    if (this.saving || this.submit) return
    this.saving = true
    this.messageError = undefined
    this.multipleChoiceQuestions = this.myForm.value.items
    this.essayQuestions = this.myForm.value.items2
    this.saveMultipleChoiceQuestion();
  }

  private saveMultipleChoiceQuestion() {
    if (this.multipleChoiceSaved || !this.multipleChoiceQuestions?.length) {
      this.saveEssayQuestion()
      return
    }
    this.topicTestService.createMultipleChoiceQuestion(this.multipleChoiceQuestions).subscribe(() => {
      this.multipleChoiceSaved = true
      this.saveEssayQuestion()
    }, error => this.onSaveError(error))
  }

  private saveEssayQuestion() {
    if (this.essaySaved || !this.essayQuestions?.length) {
      this.publishTopicTest()
      return
    }
    this.topicTestService.createEssayQuestion(this.essayQuestions).subscribe(() => {
      this.essaySaved = true
      this.publishTopicTest()
    }, error => this.onSaveError(error))
  }

  private publishTopicTest() {
    this.topicTestService.updateStatusTopicTest("COMPLETE", this.idTopicTest).subscribe(rs => {
      this.topicTestUpdate = rs
      this.saving = false
      this.submit = true;
      const modalEl = document.getElementById('exampleModal');
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
      setTimeout(() => {
        modal.hide();
      }, 1000);
    }, error => this.onSaveError(error))
  }

  private onSaveError(error: any) {
    this.saving = false
    this.messageError = error?.error?.message || "Lưu bài kiểm tra thất bại, vui lòng thử lại"
  }

  createTopicTest() {
    let topic = {
      testName: this.topicForm.value.testName,
      type: this.topicForm.value.type,
      idTeacher: this.idTeacher,
      idLesson: this.idLesson,
    }
    this.messageError = undefined
    this.topicTestService.createTopicTest(topic).subscribe(rs => {
      this.topicTestCreate = rs
      this.idTopicTest = this.topicTestCreate?.id
      this.addItem(this.idTopicTest);
      this.addItem2(this.idTopicTest);
    }, error => {
      this.messageError = error?.error?.message || "Không tạo được bài kiểm tra"
    })
  }

  updateTopicTest() {
    let topic = {
      idTeacher: this.idTeacher,
    }
    this.topicTestService.updateTopicTest(topic).subscribe(rs => {
      this.topicTestUpdate = rs
    })
  }

  ngOnDestroy(): void {
    localStorage.removeItem("beforeUrl")
  }
}
