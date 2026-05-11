package com.studyhub.dto;

import java.util.List;

public record SearchResultDto(
    List<PostDto> posts,
    List<UserDto> users,
    List<ModuleDto> modules
) {}
