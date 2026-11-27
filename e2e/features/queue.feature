@queue
Feature: Playback queue

  Scenario: Add to queue and play next from a row menu
    Given pipe is set up with the fixture instance
    And I follow the fixture channel
    When I play the first row
    Then the player phase becomes "playing"
    When I open the row menu of row 3
    And I click "Add to queue"
    Then I see "Added to queue"
    And the queue has 2 items
    When I open the row menu of row 4
    And I click "Play next"
    Then the queue is "Survive 30 Days Chained To A Stranger, Win $250,000 | Survive 30 Days On An Island With Your Ex, Win $250,000 | 7 Days Stranded in The Arctic"

  Scenario: Removing and reordering in the full player
    Given pipe is set up with the fixture instance
    When I open "/channel/UCX6OQ3DkcsbYNE6H8uQQuVA"
    And I click "Play all"
    Then the queue has 5 items
    When I open the player
    And I click "Remove 7 Days Stranded in The Arctic"
    Then the queue has 4 items
    When I click "Move 50 YouTube Legends Fight For $1,000,000 up"
    Then the queue is "Survive 30 Days Chained To A Stranger, Win $250,000 | Survive 30 Days On An Island With Your Ex, Win $250,000 | 50 YouTube Legends Fight For $1,000,000 | I Stranded 100 People In The Wilderness For $250,000"
