@channel
Feature: Channel browsing

  Scenario: A channel page lists its videos and tabs
    Given pipe is set up with the fixture instance
    When I open "/channel/UCX6OQ3DkcsbYNE6H8uQQuVA"
    Then I see "MrBeast"
    And I see "Survive 30 Days Chained To A Stranger"
    When I click the tab "Playlists"
    Then I see "Challenge Videos"
    When I click the tab "Videos"
    Then there is at least one video row

  Scenario: Play all queues the channel's videos
    Given pipe is set up with the fixture instance
    When I open "/channel/UCX6OQ3DkcsbYNE6H8uQQuVA"
    And I click "Play all"
    Then the queue has 5 items
    And the player phase becomes "playing"
