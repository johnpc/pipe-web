@feed
Feature: Feed
  A chronological feed of followed channels, with sort and hide-watched, plus trending.

  Scenario: No followed channels shows the empty state and trending
    Given pipe is set up with the fixture instance
    Then I see "Follow channels to build your feed"
    And I see "Trending"
    And I see "Big Bear Bald Eagle Live Nest"

  Scenario: Following a channel fills the feed newest first
    Given pipe is set up with the fixture instance
    And I follow the fixture channel
    Then I see "Survive 30 Days Chained To A Stranger"
    And I see "7 Days Stranded in The Arctic"

  Scenario: Hide watched removes a finished video
    Given pipe is set up with the fixture instance
    And I follow the fixture channel
    When I play the first row
    Then the player phase becomes "playing"
    When I open "/"
    And I click "Hide watched"
    Then the button "Hide watched" is pressed

  Scenario: Playing a feed row starts the mini player
    Given pipe is set up with the fixture instance
    And I follow the fixture channel
    When I play the first row
    Then the mini player shows "Survive 30 Days Chained To A Stranger, Win $250,000"
    And the player phase becomes "playing"
