import { Module, Global } from '@nestjs/common';
import { VectorstoreService } from './vectorstore.service';

@Global()
@Module({
  providers: [VectorstoreService],
  exports: [VectorstoreService],
})
export class VectorstoreModule {}
