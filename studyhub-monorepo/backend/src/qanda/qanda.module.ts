import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QandaService } from './qanda.service';
import { QandaController } from './qanda.controller';
import { Question, QuestionSchema } from './schemas/question.schema';
import { Answer, AnswerSchema } from './schemas/answer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Question.name, schema: QuestionSchema },
      { name: Answer.name, schema: AnswerSchema },
    ]),
  ],
  controllers: [QandaController],
  providers: [QandaService],
  exports: [QandaService],
})
export class QandaModule {}

