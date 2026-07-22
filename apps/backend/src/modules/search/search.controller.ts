import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Search & Discovery')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Semantic & text hybrid search across solved problems' })
  async search(
    @Query('q') query: string,
    @Query('domain') domain?: string,
    @Query('difficulty') difficulty?: number,
    @Query('limit') limit?: number,
  ) {
    return this.searchService.searchProblems(query || '', domain, difficulty, limit);
  }

  @Public()
  @Get('solvers')
  @ApiOperation({ summary: 'Discover proven problem solvers by skill or domain' })
  async searchSolvers(@Query('q') skillOrDomain: string) {
    return this.searchService.searchSolvers(skillOrDomain || '');
  }
}
