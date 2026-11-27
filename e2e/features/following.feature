@following
Feature: Following channels

  Scenario: Empty following state
    Given a fresh install of pipe
    When I open "/following"
    Then I see "Not following anyone yet"

  Scenario: Following a channel from its page lists it under Following
    Given pipe is set up with the fixture instance
    When I open "/channel/UCX6OQ3DkcsbYNE6H8uQQuVA"
    And I click "Follow"
    Then I see "Following"
    When I open "/following"
    Then I see "MrBeast"
    When I click "Unfollow MrBeast"
    Then I see "Not following anyone yet"
