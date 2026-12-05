
import {
    IsArray,
    IsBoolean,
    IsOptional,
    IsString,
    MaxLength,
    IsNotEmpty,
} from 'class-validator';

export class UpdatePostDto {

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(200)
    title?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    content?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    tags?: string[];

    @IsOptional()
    @IsBoolean()
    published?: boolean;
}
